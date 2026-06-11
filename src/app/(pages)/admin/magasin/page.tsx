"use client"
import { useState, ChangeEvent, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Edit, Trash2, Store as StoreIcon, MapPin, Phone, Mail, Globe, Plus, ArrowLeft
} from 'lucide-react'
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Separator } from '@/components/ui/separator';
import {
  useUpdateStore, useDeleteStore, useCreateStore
} from '@/services/getStore'
import { LoyaltyProgram, Store, StoreCreateDTO, User } from '@/types/types.interface'
import Loader from '@/components/loader/loader'
import { StoreForm } from '@/components/store/store-component'
import axios from 'axios'
import { API_URL, axiosConfig } from '@/lib/axios-config'
import { toast } from 'sonner'
import { colors } from '@/utils/colors'
import { motion } from 'framer-motion'

export default function StoreDashboard() {
  const router = useRouter()
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [stores, setStores] = useState<Store[]>([])
  const [store, setStore] = useState<Store | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [createFormData, setCreateFormData] = useState<StoreCreateDTO>({
    nom: '',
    adresse: '',
    code_postal: '',
    ville: '',
    pays: '',
    telephone: '',
    email: '',
    logo: '',
    site_web: '',
    admin_id: user?.id,
    actif: true
  })
// Récupérer les informations de l'utilisateur et les magasins en une seule fois
  useEffect(() => {
    const fetchUserAndStores = async () => {
      try {
        setIsLoading(true)
        const userResponse = await axios.get(`${API_URL}/api/auth/verify-token`, axiosConfig())
        const userData = userResponse.data.user
        setUser(userData)

        const storeRes = await axios.get(`${API_URL}/api/stores/user/${userData.id}`, axiosConfig())
        if (Array.isArray(storeRes.data) && storeRes.data.length > 0) {
          setStores(storeRes.data)
          setStore(prev => prev ? storeRes.data.find((item: Store) => item.id === prev.id) || storeRes.data[0] : storeRes.data[0])
        } else {
          setStores([])
          setStore(null)
        }
      } catch (err) {
        console.error("Erreur lors de la récupération des données:", err)
        if (axios.isAxiosError(err) && err.response?.data?.message) {
          setError(err.response.data.message)
        } else {
          setError("Erreur inconnue")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserAndStores()
  }, [reloadKey])
  const updateStoreMutation = useUpdateStore()
  const deleteStoreMutation = useDeleteStore()
  const createStoreMutation = useCreateStore()

  const [formData, setFormData] = useState<Partial<Store>>({
    nom: '',
    adresse: '',
    code_postal: '',
    ville: '',
    pays: '',
    telephone: '',
    email: '',
    logo: '',
    site_web: '',
    actif: true
  })

  useEffect(() => {
    if (store) setFormData(store)
  }, [store])



  useEffect(() => {
    if (user?.id) {
      setCreateFormData(prev => ({
        ...prev,
        admin_id: user.id
      }))
    }
  }, [user])

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleCreateInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setCreateFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleUpdateStore = async () => {
    if (!store?.id) return
    try {
      await updateStoreMutation.mutateAsync({ id: store.id, data: formData })
      setIsEditDialogOpen(false)
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error)
    }
  }

  const handleCreateStore = async () => {
    if (!user?.id) {
      toast.error('Vous devez être connecté pour créer un magasin')
      return
    }

    try {
      await createStoreMutation.mutateAsync({ ...createFormData, admin_id: user.id })
      setIsCreateDialogOpen(false)
      setCreateFormData({
        nom: '',
        adresse: '',
        code_postal: '',
        ville: '',
        pays: '',
        telephone: '',
        email: '',
        logo: '',
        site_web: '',
        admin_id: user.id,
        actif: true
      })
      setReloadKey(key => key + 1)
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    }
  }

  //=================

  const handleDeleteStore = async () => {
    if (!store?.id) return
    try {
      await deleteStoreMutation.mutateAsync(store.id)
      setReloadKey(key => key + 1)
      setStore(null)
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  if (isLoading) return <Loader message="Chargement des informations..." />

  // if (error) {
  //   return (
  //     <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white p-4">
  //       <motion.div
  //         initial={{ opacity: 0, y: 20 }}
  //         animate={{ opacity: 1, y: 0 }}
  //         className="container mx-auto max-w-md"
  //       >
  //         <Card className="border border-gray-100 shadow-sm">
  //           <CardHeader>
  //             <CardTitle className="text-center" style={{ color: colors.orange }}>Erreur</CardTitle>
  //           </CardHeader>
  //           <CardContent className="text-center">
  //             <p style={{ color: colors.gray }}>{error}</p>
  //           </CardContent>
  //         </Card>
  //       </motion.div>
  //     </div>
  //   )
  // }

  if (!store) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="container mx-auto max-w-md"
        >
          <Card className="border border-gray-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-center" style={{ color: colors.darkGray }}>
                Aucun magasin trouvé
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p style={{ color: colors.gray }}>Vous n'avez pas encore de magasin configuré.</p>
            </CardContent>
            <CardFooter className="flex justify-center">
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    className="flex items-center gap-2"
                    style={{ backgroundColor: colors.orange, color: 'white' }}
                  >
                    <Plus className="h-4 w-4" />
                    Créer un magasin
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle style={{ color: colors.darkGray }}>
                      Créer un nouveau magasin
                    </DialogTitle>
                    <DialogDescription style={{ color: colors.gray }}>
                      Remplissez les informations pour créer votre magasin.
                    </DialogDescription>
                  </DialogHeader>
                  <StoreForm
                    formData={createFormData}
                    handleChange={handleCreateInputChange}
                    setFormData={setCreateFormData}
                    mode="create"
                  />
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      Annuler
                    </Button>
                    <Button
                      onClick={handleCreateStore}
                      style={{ backgroundColor: colors.orange }}
                    >
                      Créer le magasin
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    )
  }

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
                Gestion des magasins
              </h1>
              <p className="text-sm mt-1" style={{ color: colors.gray }}>
                Gérez les magasins liés à votre compte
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
                  Créer
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle style={{ color: colors.darkGray }}>
                    Créer un nouveau magasin
                  </DialogTitle>
                  <DialogDescription style={{ color: colors.gray }}>
                    Remplissez les informations pour créer votre magasin.
                  </DialogDescription>
                </DialogHeader>
                <StoreForm
                  formData={createFormData}
                  handleChange={handleCreateInputChange}
                  setFormData={setCreateFormData}
                  mode="create"
                />
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button
                    onClick={handleCreateStore}
                    style={{ backgroundColor: colors.orange }}
                  >
                    Créer le magasin
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center gap-2"
                  style={{ borderColor: colors.orange, color: colors.orange }}
                >
                  <Edit className="h-4 w-4" />
                  Modifier
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle style={{ color: colors.darkGray }}>
                    Modifier les informations du magasin
                  </DialogTitle>
                  <DialogDescription style={{ color: colors.gray }}>
                    Mettez à jour les informations de votre magasin ici.
                  </DialogDescription>
                </DialogHeader>
                <StoreForm
                  formData={formData}
                  handleChange={handleInputChange}
                  setFormData={setFormData}
                  mode="edit"
                />
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button
                    onClick={handleUpdateStore}
                    style={{ backgroundColor: colors.orange }}
                  >
                    Enregistrer les modifications
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center gap-2"
                  style={{ borderColor: 'rgb(239 68 68)', color: 'rgb(239 68 68)' }}
                >
                  <Trash2 className="h-4 w-4" />
                  Supprimer
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle style={{ color: colors.darkGray }}>
                    Êtes-vous sûr ?
                  </AlertDialogTitle>
                  <AlertDialogDescription style={{ color: colors.gray }}>
                    Cette action est irréversible. Cela supprimera définitivement votre magasin
                    et toutes les données associées.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteStore}
                    style={{ backgroundColor: 'rgb(239 68 68)' }}
                  >
                    Supprimer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </motion.div>

        {stores.length > 1 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stores.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStore(item)}
                className={`rounded-lg border bg-white p-4 text-left shadow-sm transition hover:border-[#F25828] ${
                  store?.id === item.id ? 'border-[#F25828]' : 'border-gray-100'
                }`}
              >
                <p className="font-medium" style={{ color: colors.darkGray }}>{item.nom}</p>
                <p className="mt-1 text-sm" style={{ color: colors.gray }}>{item.ville || item.adresse}</p>
              </button>
            ))}
          </div>
        )}

        {/* Informations du magasin */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid md:grid-cols-2 gap-6"
        >
          {/* Détails principaux */}
          <Card className="border border-gray-100 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: colors.darkGray }}>
                <StoreIcon className="h-5 w-5" style={{ color: colors.orange }} />
                Informations générales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-medium" style={{ color: colors.darkGray }}>{store.nom}</h3>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-1" style={{ color: colors.gray }} />
                  <div style={{ color: colors.gray }}>
                    <p>{store.adresse}</p>
                    <p>{store.code_postal} {store.ville}</p>
                    <p>{store.pays}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card className="border border-gray-100 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: colors.darkGray }}>
                <Mail className="h-5 w-5" style={{ color: colors.orange }} />
                Contact
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2" style={{ color: colors.gray }}>
                  <Phone className="h-4 w-4" />
                  <span>{store.telephone}</span>
                </div>
                <div className="flex items-center gap-2" style={{ color: colors.gray }}>
                  <Mail className="h-4 w-4" />
                  <span>{store.email}</span>
                </div>
                {store.site_web && (
                  <div className="flex items-center gap-2" style={{ color: colors.gray }}>
                    <Globe className="h-4 w-4" />
                    <a
                      href={store.site_web}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#F25828] transition-colors"
                    >
                      {store.site_web}
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
