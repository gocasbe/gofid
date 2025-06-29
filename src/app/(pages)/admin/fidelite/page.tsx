/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useState, useEffect, ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, Edit, Trash2, ToggleLeft, ToggleRight, Download, ArrowLeft } from 'lucide-react'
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
import { colors } from '@/utils/colors'
import { motion } from 'framer-motion'
import { ProgramFormUpdate } from '@/components/fidelite/update-client-component'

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
  const [createFormData, setCreateFormData] = useState<LoyaltyProgramCreateDTO>(
    {
    magasin_id: '',
    seuil_points: 0,
    montant_declenchement: 0,
    points_attribues: 0,
    date_debut: new Date().toISOString(),
    description: '',
    actif: true,
    nom: 'Maduka',
  }
)
  const [editFormData, setEditFormData] = useState<LoyaltyProgramUpdateDTO>({
    seuil_points: 0,
    montant_declenchement: 0,
    points_attribues: 0,
    date_debut: new Date().toISOString(),
    description: '',
    actif: true,
    nom: '',
  })
  const [currentProgram, setCurrentProgram] = useState<LoyaltyProgram | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  // Responsive breakpoints
  const [isMobile, setIsMobile] = useState(false)
//============================================== 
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
    const fetchUserAndStores = async () => {
      try {
        // Récupérer les infos utilisateur
        const userResponse = await axios.get(`${API_URL}/api/auth/me`, axiosConfig())
        const userData = userResponse.data.user
        setUser(userData)
        localStorage.setItem("userId", userData.id)

        // Récupérer les magasins de l'utilisateur
        const storeRes = await axios.get(`${API_URL}/api/stores/user/${userData.id}`, axiosConfig())
        if (Array.isArray(storeRes.data) && storeRes.data.length > 0) {
          const storeData = storeRes.data[0]
          console.log("Programme de fidelite:", storeData.loyaltyProgram)
          setStore(storeData)
          setProgram(storeData.loyaltyProgram)
          setCreateFormData(prev => ({
            ...prev,
            magasin_id: storeData.id.toString()
          }))
        }
      } catch (err) {
        console.error("Erreur lors de la récupération des données:", err)
        if (axios.isAxiosError(err) && err.response?.data?.message) {
          setError(err.response.data.message)
        } else {
          setError("Erreur inconnue")
        }
      } finally {
        setLoading(false)
      }
    }

    fetchUserAndStores()
  }, [])

  // Gestion de la création
  const handleCreate = async () => {
    if (!store?.id){
      console.log("Aucun magasin trouvé")
      toast.error("Aucun magasin trouvé. Veuillez créer un magasin d'abord.")
      return
    }

    try {
      const programData: LoyaltyProgramCreateDTO = {
        ...createFormData,
        magasin_id: store.id.toString(),
        // date_debut: new Date().toISOString(),
        //actif: true
      }

      const createdProgram = await createLoyaltyProgram(programData)
      
      setIsCreateDialogOpen(false)
      // setProgram(response.loyaltyProgram)
      setProgram(createdProgram)
      setCreateFormData({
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
      nom: editFormData.nom,
      description: editFormData.description,
      montant_declenchement: editFormData.montant_declenchement,
      points_attribues: editFormData.points_attribues,
      seuil_points: editFormData.seuil_points,
      actif: editFormData.actif,
      ...(editFormData.date_fin && { date_fin: editFormData.date_fin })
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

  if (loading) return <Loader message="Chargement des informations..." />

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="container mx-auto max-w-md"
        >
          <Card className="border border-gray-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-center" style={{ color: colors.orange }}>Erreur</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p style={{ color: colors.gray }}>{error}</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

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

  const handleToggleActive = async (program: LoyaltyProgram) => {
    try {
      const updatedProgram = {
        ...program,
        actif: !program.actif
      };
      await updateLoyaltyProgram(program.id, updatedProgram);
      setProgram(updatedProgram);
      toast.success(`Programme ${updatedProgram.actif ? 'activé' : 'désactivé'} avec succès`);
    } catch (error) {
      toast.error("Erreur lors de la modification du statut");
    }
  };

  const handleCreateFormChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCreateFormData(prev => ({
      ...prev,
      [name]: ['seuil_points', 'montant_declenchement', 'points_attribues'].includes(name)
        ? Number(value)
        : value
    }));
  };

  const handleEditFormChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: ['seuil_points', 'montant_declenchement', 'points_attribues'].includes(name)
        ? Number(value)
        : value
    }));
  };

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
                Programme de Fidélité
              </h1>
              <p className="text-sm mt-1" style={{ color: colors.gray }}>
                Gérez votre programme de fidélité et vos récompenses
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="flex items-center gap-2"
                  style={{ backgroundColor: colors.orange, color: 'white' }}
                >
                  <Plus className="h-4 w-4" />
                  Nouveau programme
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle style={{ color: colors.darkGray }}>
                    Créer un nouveau programme
                  </DialogTitle>
                  <DialogDescription style={{ color: colors.gray }}>
                    Configurez les détails de votre nouveau programme de fidélité.
                  </DialogDescription>
                </DialogHeader>
                <ProgramForm
                  formData={createFormData}
                  handleChange={handleCreateFormChange}
                  setFormData={setCreateFormData}
                />
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button 
                    onClick={handleCreate}
                    style={{ backgroundColor: colors.orange }}
                  >
                    Créer le programme
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>

        {/* Barre de recherche */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" style={{ color: colors.gray }} />
            <Input
              placeholder="Rechercher un programme..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
            />
          </div>
        </motion.div>

        {/* Liste des programmes */}
        {/* <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead style={{ color: colors.darkGray }}>Nom</TableHead>
                <TableHead style={{ color: colors.darkGray }}>Points requis</TableHead>
                <TableHead style={{ color: colors.darkGray }}>Montant min.</TableHead>
                <TableHead style={{ color: colors.darkGray }}>Points attribués</TableHead>
                <TableHead style={{ color: colors.darkGray }}>Statut</TableHead>
                <TableHead style={{ color: colors.darkGray }}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {program ? (
                <TableRow key={program.id}>
                  <TableCell className="font-medium" style={{ color: colors.darkGray }}>
                    {program.nom}
                  </TableCell>
                  <TableCell style={{ color: colors.gray }}>{program.seuil_points}</TableCell>
                  <TableCell style={{ color: colors.gray }}>{program.montant_declenchement}€</TableCell>
                  <TableCell style={{ color: colors.gray }}>{program.points_attribues}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={program.actif ? "default" : "secondary"}
                      style={{ 
                        backgroundColor: program.actif ? `${colors.orange}20` : 'rgb(243 244 246)',
                        color: program.actif ? colors.orange : colors.gray
                      }}
                    >
                      {program.actif ? "Actif" : "Inactif"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="hover:bg-gray-100"
                            onClick={() => {
                              setCurrentProgram(program);
                              setEditFormData({
                                nom: program.nom,
                                description: program.description,
                                montant_declenchement: program.montant_declenchement,
                                points_attribues: program.points_attribues,
                                seuil_points: program.seuil_points,
                                actif: program.actif,
                                date_debut: program.date_debut,
                                date_fin: program.date_fin
                              });
                            }}
                          >
                            <Edit className="h-4 w-4" style={{ color: colors.orange }} />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle style={{ color: colors.darkGray }}>
                              Modifier le programme
                            </DialogTitle>
                            <DialogDescription style={{ color: colors.gray }}>
                              Modifiez les paramètres de votre programme de fidélité.
                            </DialogDescription>
                          </DialogHeader>
                          <ProgramFormUpdate
                            formData={editFormData}
                            handleChange={handleEditFormChange}
                            setFormData={setEditFormData as React.Dispatch<React.SetStateAction<LoyaltyProgramUpdateDTO>>}
                          />
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                              Annuler
                            </Button>
                            <Button 
                              onClick={handleUpdate}
                              style={{ backgroundColor: colors.orange }}
                            >
                              Enregistrer
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" style={{ color: 'rgb(239 68 68)' }} />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle style={{ color: colors.darkGray }}>
                              Êtes-vous sûr ?
                            </AlertDialogTitle>
                            <AlertDialogDescription style={{ color: colors.gray }}>
                              Cette action est irréversible. Cela supprimera définitivement ce programme
                              de fidélité et toutes les données associées.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(program.id)}
                              style={{ backgroundColor: 'rgb(239 68 68)' }}
                            >
                              Supprimer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="hover:bg-gray-100"
                        onClick={() => handleToggleActive(program)}
                      >
                        {program.actif ? (
                          <ToggleRight className="h-4 w-4" style={{ color: colors.orange }} />
                        ) : (
                          <ToggleLeft className="h-4 w-4" style={{ color: colors.gray }} />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8" style={{ color: colors.gray }}>
                    Aucun programme de fidélité trouvé
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </motion.div> */}

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5, delay: 0.2 }}
  className="space-y-4"
>
  {program ? (
      <div
        key={program.id}
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800">{program.nom}</h3>
          <Badge
            className={`text-xs px-2 py-1 rounded-full ${
              program.actif ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'
            }`}
          >
            {program.actif ? 'Actif' : 'Inactif'}
          </Badge>
        </div>

        <div className="text-sm text-gray-600 space-y-1">
          <p><strong>Points requis :</strong> {program.seuil_points}</p>
          <p><strong>Montant min. :</strong> {program.montant_declenchement} €</p>
          <p><strong>Points attribués :</strong> {program.points_attribues}</p>
        </div>

        <div className="flex items-center justify-between pt-0 gap-1 flex-nowrap">
          {/* Bouton Éditer */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setCurrentProgram(program);
                  setEditFormData({
                    nom: program.nom,
                    description: program.description,
                    montant_declenchement: program.montant_declenchement,
                    points_attribues: program.points_attribues,
                    seuil_points: program.seuil_points,
                    actif: program.actif,
                    date_debut: program.date_debut,
                    date_fin: program.date_fin
                  });
                }}
              >
                <Edit className="h-4 w-4 mr-1" /> Modifier
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-gray-800">Modifier le programme</DialogTitle>
                <DialogDescription className="text-gray-500">
                  Modifiez les paramètres de votre programme de fidélité.
                </DialogDescription>
              </DialogHeader>
              <ProgramFormUpdate
                formData={editFormData}
                handleChange={handleEditFormChange}
                setFormData={setEditFormData}
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleUpdate} className="bg-orange-500 text-white">
                  Enregistrer
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Bouton Supprimer */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <Trash2 className="h-4 w-4 mr-1" /> Supprimer
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-gray-800">Confirmer la suppression</AlertDialogTitle>
                <AlertDialogDescription className="text-gray-500">
                  Cette action est irréversible. Cela supprimera définitivement ce programme.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => handleDelete(program.id)}
                  className="bg-red-500 text-white"
                >
                  Supprimer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {/* Toggle */}
          <div className="flex items-center gap-2">
            {/* <span className="text-sm font-medium" style={{ color: colors.gray }}>
              {program.actif ? 'Actif' : 'Inactif'}
            </span> */}
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => handleToggleActive(program)}
              className="relative p-2 hover:bg-gray-50 rounded-lg transition-all duration-200"
            >
              <div className={`w-12 h-6 rounded-full transition-all duration-300 flex items-center ${
                program.actif 
                  ? 'bg-orange-500 justify-end' 
                  : 'bg-gray-200 justify-start'
              }`}>
                <div className={`w-4 h-4 rounded-full transition-all duration-300 ${
                  program.actif 
                    ? 'bg-white mx-1' 
                    : 'bg-gray-400 mx-1'
                }`} />
              </div>
            </Button>
          </div>
        </div>
      </div>
    
  ) : (
    <div className="text-center text-gray-500 text-sm py-6">
      Aucun programme de fidélité trouvé
    </div>
  )}
</motion.div>


      </div>
    </div>
  )
}