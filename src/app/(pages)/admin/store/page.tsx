// /* eslint-disable react-hooks/rules-of-hooks */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// /* eslint-disable @typescript-eslint/no-unused-vars */

// "use client"

// import { useState, ChangeEvent, useEffect, use } from 'react'
// import { useRouter } from 'next/navigation'
// import { Edit, Trash2, Store as StoreIcon, MapPin, Phone, Mail, Globe, Plus } from 'lucide-react'
// import { Button } from '@/components/ui/button'
// import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
// import { Badge } from '@/components/ui/badge'
// import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
// import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog'
// import { Separator } from '@/components/ui/separator'
// import { useStores, useStoreById, useUpdateStore, useDeleteStore, useAdminStores, useCreateStore } from '@/services/getStore'
// import { LoyaltyProgram, Store, StoreCreateDTO, User } from '@/types/types.interface'
// import Loader from '@/components/loader/loader'
// import { StoreForm } from '@/components/store/store-component'
// import axios from 'axios'
// import { API_URL, axiosConfig } from '@/lib/axios-config'
// import { toast } from 'sonner'
// import { useAdminStoresEffect } from '@/services/getStoreById';
// export default function StoreDashboard() {
//   const router = useRouter()
//   const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
//   const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
//   const [isLoading, setIsLoading] = useState(true)
//   const [store, setStore] = useState<Store | null>(null)
//   const [program, setProgram] = useState<LoyaltyProgram | null>(null)
  
//   // RECUPERER L'ID DE L'ADMINISTRATEUR CONNECTE
//   const [user, setUser] = useState<User | null>(null)
//   const [error, setError] = useState<string | null>(null)

//   // Récupérer les informations de l'utilisateur et les magasins en une seule fois
//   useEffect(() => {
//     const fetchUserAndStores = async () => {
//       try {
//         // Récupérer les informations de l'utilisateur
//         const userResponse = await axios.get(`${API_URL}/api/auth/me`, axiosConfig())
//         setUser(userResponse.data)
        
//         // Récupérer les magasins une fois que nous avons l'ID de l'utilisateur
//         const storeOptions = {
//           method: 'GET',
//           url: `${API_URL}/api/stores/user/${userResponse.data.id || '4'}`,
//           headers: axiosConfig().headers
//         };

//         const storeResponse = await axios.request(storeOptions)
//         if (storeResponse.data && storeResponse.data.length > 0) {
//           setStore(storeResponse.data[0])
//           setIsLoading(false)
//         }
//       } catch (err) {
//         console.error("Erreur lors de la récupération des données:", err)
//         if (typeof err === "object" && err !== null && "response" in err) {
//           const errorWithResponse = err as { response?: { data?: { message?: string } } }
//           setError(errorWithResponse.response?.data?.message || "Erreur inconnue")
//         } else {
//           setError("Erreur inconnue")
//         }
//         setIsLoading(false)
//       }
//     }

//     fetchUserAndStores()
//   }, []) // Dépendance vide pour n'exécuter qu'une seule fois au montage

//   // Utilisation du hook useAdminStores
// //   const fetchAdminStores = async () => {
//     // const { stores, isLoading: isLoadingStores, error:   errorStores } = useAdminStoresEffect(user?.id ? user.id.toString() : undefined);

  
  
  
// //   const { data: stores, isLoading: storesLoading } = useAdminStores(user?.id ? user.id.toString() : undefined)

//   // Mettre à jour le store quand les données sont chargées
// //   useEffect(() => {
// //     if (stores && stores.length > 0) {
// //       setStore(stores[0])
// //     }
// //   }, [stores])

//   const updateStoreMutation = useUpdateStore()
//   const deleteStoreMutation = useDeleteStore()
//   const createStoreMutation = useCreateStore()

//   const [formData, setFormData] = useState<Partial<Store>>(store || {
//     nom: '',
//     adresse: '',
//     code_postal: '',
//     ville: '',
//     pays: '',
//     telephone: '',
//     email: '',
//     logo: '',
//     site_web: '',
//     actif: true
//   })

//   // Mettre à jour formData quand le store change
//   useEffect(() => {
//     if (store) {
//       setFormData(store)
//     }
//   }, [store]) // Ne se déclenche que lorsque le store change

//   const [createFormData, setCreateFormData] = useState<StoreCreateDTO>({
//     nom: '',
//     adresse: '',
//     code_postal: '',
//     ville: '',
//     pays: '',
//     telephone: '',
//     email: '',
//     logo: '',
//     site_web: '',
//     admin_id: user?.id,
//     actif: true
//   })

//   // Mettre à jour createFormData quand l'utilisateur est chargé
//   useEffect(() => {
//     if (user?.id) {
//       setCreateFormData(prev => ({
//         ...prev,
//         admin_id: user.id
//       }))
//     }
//   }, [user]) // Ne se déclenche que lorsque l'utilisateur change

//   const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//     const { name, value } = e.target
//     setFormData({ ...formData, [name]: value })
//   }

//   const handleCreateInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//     const { name, value } = e.target
//     setCreateFormData({ ...createFormData, [name]: value })
//   }

//   const handleUpdateStore = async () => {
//     if (!store?.id) return

//     try {
//       await updateStoreMutation.mutateAsync({
//         id: store.id,
//         data: formData
//       })
//       setIsEditDialogOpen(false)
//     } catch (error) {
//       console.error('Erreur lors de la mise à jour:', error)
//     }
//   }

//   const handleCreateStore = async () => {
//     if (!user?.id) {
//       toast.error('Erreur', {
//         description: 'Vous devez être connecté pour créer un magasin',
//         duration: 3000,
//       })
//       return
//     }

//     try {
//       await createStoreMutation.mutateAsync({
//         ...createFormData,
//         admin_id: user.id
//       })
//       setIsCreateDialogOpen(false)
//       setCreateFormData({
//         nom: '',
//         adresse: '',
//         code_postal: '',
//         ville: '',
//         pays: '',
//         telephone: '',
//         email: '',
//         logo: '',
//         site_web: '',
//         admin_id: user.id,
//         actif: true
//       })
//     } catch (error) {
//       console.error('Erreur lors de la création:', error)
//     }
//   }

//   const handleDeleteStore = async () => {
//     if (!store?.id) return

//     try {
//       await deleteStoreMutation.mutateAsync(store.id)
//       router.push('/admin/dashboard')
//     } catch (error) {
//       console.error('Erreur lors de la suppression:', error)
//     }
//   }

//   if (isLoading) {
//     return <Loader message="Chargement des informations..." />
//   }

//   if (error) {
//     return (
//       <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
//         <Card className="w-full max-w-md">
//           <CardHeader>
//             <CardTitle className="text-center text-red-600">Erreur</CardTitle>
//           </CardHeader>
//           <CardContent className="text-center">
//             <p className="text-gray-600">{error}</p>
//           </CardContent>
//         </Card>
//       </div>
//     )
//   }

//   if (!store) {
//     return (
//       <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
//         <Card className="w-full max-w-md">
//           <CardHeader>
//             <CardTitle className="text-center">Aucun magasin trouvé</CardTitle>
//           </CardHeader>
//           <CardContent className="text-center">
//             <p className="text-gray-600">Vous n'avez pas encore de magasin configuré.</p>
//           </CardContent>
//           <CardFooter className="flex justify-center">
//             <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
//               <DialogTrigger asChild>
//                 <Button className="flex items-center gap-2">
//                   <Plus className="h-4 w-4" />
//                   Créer un magasin
//                 </Button>
//               </DialogTrigger>
//               <DialogContent className="sm:max-w-[600px]">
//                 <DialogHeader>
//                   <DialogTitle>Créer un nouveau magasin</DialogTitle>
//                   <DialogDescription>
//                     Remplissez les informations pour créer votre magasin.
//                   </DialogDescription>
//                 </DialogHeader>
//                 <StoreForm
//                   formData={createFormData}
//                   handleChange={handleCreateInputChange}
//                   setFormData={setCreateFormData}
//                   mode="create"
//                 />
//                 <DialogFooter>
//                   <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
//                     Annuler
//                   </Button>
//                   <Button onClick={handleCreateStore}>
//                     Créer le magasin
//                   </Button>
//                 </DialogFooter>
//               </DialogContent>
//             </Dialog>
//           </CardFooter>
//         </Card>
//       </div>
//     )
//   }



/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */

"use client"

import { useState, ChangeEvent, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Edit, Trash2, Store as StoreIcon, MapPin, Phone, Mail, Globe, Plus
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

export default function StoreDashboard() {
  const router = useRouter()
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [store, setStore] = useState<Store | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState<string | null>(null)

// Récupérer les informations de l'utilisateur et les magasins en une seule fois
  useEffect(() => {
    const fetchUserAndStores = async () => {
      try {
        const userResponse = await axios.get(`${API_URL}/api/auth/me`, axiosConfig())
        const userData = userResponse.data.user
        console.log("Current userData", userData);
        console.log("Current userData.id", userData.id);
        setUser(userData)

        console.log(`${API_URL}/api/stores/user/${userData.id}`)
        const storeRes = await axios.get(`${API_URL}/api/stores/user/${userData.id}`, axiosConfig())
        console.log("Current storeRes", storeRes);
        if (Array.isArray(storeRes.data) && storeRes.data.length > 0) {
          setStore(storeRes.data[0])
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
  }, [])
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
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    }
  }

  const handleDeleteStore = async () => {
    if (!store?.id) return
    try {
      await deleteStoreMutation.mutateAsync(store.id)
      router.push('/admin/dashboard')
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  if (isLoading) return <Loader message="Chargement des informations..." />

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-red-600">Erreur</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-600">{error}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!store) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Aucun magasin trouvé</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-600">Vous n'avez pas encore de magasin configuré.</p>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Créer un magasin
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Créer un nouveau magasin</DialogTitle>
                  <DialogDescription>Remplissez les informations pour créer votre magasin.</DialogDescription>
                </DialogHeader>
                <StoreForm
                  formData={createFormData}
                  handleChange={handleCreateInputChange}
                  setFormData={setCreateFormData}
                  mode="create"
                />
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Annuler</Button>
                  <Button onClick={handleCreateStore}>Créer le magasin</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardFooter>
        </Card>
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestion du Magasin</h1>
            <p className="mt-1 text-sm text-gray-600">Gérez les informations de votre magasin</p>
          </div>
          <div className="mt-4 sm:mt-0 flex gap-2">
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                  <Edit className="h-4 w-4" />
                  Modifier
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Modifier les informations du magasin</DialogTitle>
                  <DialogDescription>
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
                  <Button onClick={handleUpdateStore}>
                    Enregistrer les modifications
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="flex items-center gap-2">
                  <Trash2 className="h-4 w-4" />
                  Supprimer
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action ne peut pas être annulée. Cela supprimera définitivement votre magasin
                    et toutes les données associées.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteStore}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Supprimer définitivement
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Informations principales */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <StoreIcon className="h-5 w-5" />
                Informations principales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <img
                  src={store.logo || '/default-store-logo.png'}
                  alt={`Logo ${store.nom}`}
                  className="h-24 w-24 rounded-lg object-cover border"
                />
                <div>
                  <h2 className="text-xl font-semibold">{store.nom}</h2>
                  <Badge variant={store.actif ? "default" : "secondary"} className="mt-2">
                    {store.actif ? "Actif" : "Inactif"}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-gray-500 mt-1" />
                  <div>
                    <p className="font-medium">Adresse</p>
                    <p className="text-sm text-gray-600">{store.adresse}</p>
                    <p className="text-sm text-gray-600">{store.code_postal} {store.ville}</p>
                    <p className="text-sm text-gray-600">{store.pays}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="font-medium">Téléphone</p>
                    <p className="text-sm text-gray-600">{store.telephone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-sm text-gray-600">{store.email}</p>
                  </div>
                </div>
                {store.site_web && (
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="font-medium">Site web</p>
                      <a
                        href={store.site_web}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        {store.site_web}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Statistiques et informations supplémentaires */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Clients fidèles</p>
                    <p className="text-2xl font-bold">{store.clients || 0}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Programmes actifs</p>
                    <p className="text-2xl font-bold">{store.loyaltyProgram ? 1 : 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => router.push('/admin/fidelite')}
                >
                  Gérer le programme de fidélité
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => router.push('/admin/users')}
                >
                  Voir tous les clients
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
