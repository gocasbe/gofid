/* eslint-disable @typescript-eslint/no-unused-vars */
"use client" // Ajoutez cette directive au début du fichier

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, Edit, Trash2, ToggleLeft, ToggleRight, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { ToastAction } from "@/components/ui/toast";
import { useToast } from '@/hooks/use-toast'
import { Store, LoyaltyProgram,User, LoyaltyProgramCreateDTO } from '@/types/types.interface'
import { useAllLoyaltyPrograms, useCreateLoyaltyProgram, useLoyaltyProgramByStoreId } from '@/services/loyalty.api'
import { useAuth } from '@/services/auth.apis';
import { useAdminStores } from '@/services/store.apis';
import ProgramForm from '@/components/fidelite/client-component';


export default function LoyaltyProgramDashboard() {
  const { toast } = useToast()
  const router = useRouter()
  // const { mutate, data: user , isSuccess} = useAuth()
  

  // const { data: program } = useAllLoyaltyPrograms()
  const createProgram = useCreateLoyaltyProgram()

  const [store, setStore] = useState<Store | null>(null)
  const [programs, setProgram] = useState<LoyaltyProgramCreateDTO[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [currentProgram, setCurrentProgram] = useState<LoyaltyProgramCreateDTO | null>(null)
  const [formData, setFormData] = useState<LoyaltyProgramCreateDTO>({
    nom: '',
    description: '',
    taux_conversion: 0,
    seuil_palier: 0,
    bonus_palier: 0,
    date_debut: new Date(),
    date_fin: undefined
  })
const [userId, setUserId] = useState<number | null>(null);
useEffect(() => {
  if (typeof window !== 'undefined') {
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) {
      setUserId(Number(storedUserId));
    }
  }
}, []);
 // Appel du hook useAdminStores
  const { data: stores, isLoading, isError, error } = useAdminStores(userId ?? 0);


  const handleCreate = () => {
    setProgram(prev => [...prev, formData])
    createProgram.mutate(formData)
    setIsCreateDialogOpen(false)
    toast({
      variant: "default",
      title: "Succès",
      description: "Programme créé avec succès",
    })
    setFormData({
      nom: '',
      description: '',
      taux_conversion: 0,
      seuil_palier: 0,
      bonus_palier: 0,
      date_debut: new Date(),
      date_fin: undefined
    })
  }

  const handleUpdate = () => {
    if (!currentProgram) return
    setProgram(prev => prev.map(p => (p.nom === currentProgram.nom ? { ...formData } : p)))
    setCurrentProgram(null)
    setIsEditDialogOpen(false)
    toast({
      variant: "default",
      title: "Succès",
      description: "Programme mis à jour avec succès",
    })
  }

  const handleDelete = (programName: string) => {
    setProgram(prev => prev.filter(p => p.nom !== programName))
    toast({
      variant: "destructive",
      title: "Programme supprimé",
      description: `Le programme "${programName}" a été supprimé avec succès.`,
    })
  }

  const toggleProgramStatus = (programName: string) => {
    toast({
      variant: "default",
      title: "Statut modifié",
      description: `Statut du programme "${programName}" mis à jour.`,
    })
  }
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("authToken");
      console.log("Token:", token);
    }
  }, []);

  if (isLoading) {
    return <p>Chargement des magasins...</p>;
  }

  if (isError) {
    return (
      <p className="text-red-500">
        Une erreur s'est produite : {error instanceof Error ? error.message : "Erreur inconnue"}
      </p>
    );
  }
  console.log("Stores :", stores)
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Programme de Fidélité</h1>
            <p className="text-gray-600 mt-1">Gérez les programmes de fidélité de votre magasin</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="outline" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Exporter
            </Button>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Nouveau Programme
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Créer un nouveau programme</DialogTitle>
                  <DialogDescription>
                    Remplissez les détails de votre nouveau programme de fidélité.
                  </DialogDescription>
                </DialogHeader>
                <ProgramForm formData={formData} handleChange={(e) => {
                  const { name, value } = e.target
                  setFormData(prev => ({
                    ...prev,
                    [name]: name === 'taux_conversion' || name === 'seuil_palier' || name === 'bonus_palier' 
                      ? Number(value) 
                      : value
                  }))
                }} setFormData={setFormData} />
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleCreate}>Créer</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {/* Store Info Card */}
        {stores && (
          <Card className="mb-8">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle>Informations du Magasin</CardTitle>
              <Button variant="outline" size="sm" onClick={() => router.push('/admin/store-settings')}>
                Modifier
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center space-x-4">
                  {store && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={store?.logo || '/default-logo.png'}
                      alt={`Logo ${store?.nom}`}
                      className="h-16 w-16 rounded-md object-cover"
                    />
                  )}
                  <div>
                    <h3 className="text-lg font-medium">{store?.nom}</h3>
                    <p className="text-sm text-gray-500">{store?.adresse}, {store?.code_postal} {store?.ville}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm">
                    <span className="font-medium">Email:</span> {store?.email}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Téléphone:</span> {store?.telephone}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Statut:</span>
                    <Badge variant={store?.actif ? 'default' : 'secondary'} className="ml-2">
                      {store?.actif ? 'Actif' : 'Inactif'}
                    </Badge>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Programs Section */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle>Programmes de Fidélité</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher un programme..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Taux</TableHead>
                  <TableHead>Seuil</TableHead>
                  <TableHead>Bonus</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {programs.length > 0 ? (
                  programs.map((program) => (
                    <TableRow key={program.nom}>
                      <TableCell className="font-medium">{program.nom}</TableCell>
                      <TableCell>{program.description}</TableCell>
                      <TableCell>1pt / {program.taux_conversion}€</TableCell>
                      <TableCell>{program.seuil_palier} pts</TableCell>
                      <TableCell>+{program.bonus_palier} pts</TableCell>
                      <TableCell>
                        {program.date_debut.toLocaleDateString()} -{' '}
                        {program.date_fin ? program.date_fin.toLocaleDateString() : 'Indéfinie'}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleProgramStatus(program.nom)}
                        >
                          {true ? (
                            <ToggleRight className="h-5 w-5 text-green-500" />
                          ) : (
                            <ToggleLeft className="h-5 w-5 text-gray-400" />
                          )}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Dialog 
                            open={isEditDialogOpen && currentProgram?.nom === program.nom} 
                            onOpenChange={(open) => {
                              if (open) {
                                setCurrentProgram(program)
                                setFormData(program)
                              } else {
                                setCurrentProgram(null)
                              }
                              setIsEditDialogOpen(open)
                            }}
                          >
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[600px]">
                              <DialogHeader>
                                <DialogTitle>Modifier le programme</DialogTitle>
                                <DialogDescription>
                                  Modifiez les détails de votre programme de fidélité.
                                </DialogDescription>
                              </DialogHeader>
                              <ProgramForm formData={formData} handleChange={(e) => {
                                const { name, value } = e.target
                                setFormData(prev => ({
                                  ...prev,
                                  [name]: name === 'taux_conversion' || name === 'seuil_palier' || name === 'bonus_palier' 
                                    ? Number(value) 
                                    : value
                                }))
                              }} setFormData={setFormData} />
                              <DialogFooter>
                                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                                  Annuler
                                </Button>
                                <Button onClick={handleUpdate}>Enregistrer</Button>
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
                                  onClick={() => handleDelete(program.nom)}
                                >
                                  Supprimer
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      Aucun programme trouvé
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="flex justify-between">
            <div className="text-sm text-gray-500">
              {programs.length} programme(s) affiché(s)
            </div>
          </CardFooter>
        </Card>
      </main>
    </div>
  )
}
