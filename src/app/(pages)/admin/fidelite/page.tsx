/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/rules-of-hooks */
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
// import { useToast } from '@/hooks/use-toast'
import { Store, User } from '@/types/types.interface'
import { useAuth } from '@/services/auth.apis';
import { useAdminStores } from '@/services/store.apis';
import {ProgramForm} from '@/components/fidelite/client-component';
import { getUserId} from '@/lib/axios-config'
import { getUserStores } from '@/services/getStore';
import axios from 'axios';
import { API_URL } from '@/lib/axios-config';

export interface LoyaltyProgramCreateDTO {
  magasin_id: string;
  seuil_points: number;
  montant_declenchement: number;
  points_attribues: number;
  date_debut: string;
  date_fin?: string;
  description?: string;
  actif: boolean;
  nom?: string;
}

export interface LoyaltyProgram extends Omit<LoyaltyProgramCreateDTO, 'magasin_id'> {
  id: number;
  magasin_id: number;
  createdAt: string;
  updatedAt: string;
}

export default function LoyaltyProgramDashboard() {
    
  const [store, setStore] = useState<Store | null>(null)
  const [programs, setProgram] = useState<LoyaltyProgram | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [currentProgram, setCurrentProgram] = useState<LoyaltyProgram | null>(null)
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
  });
  // const { toast } = useToast()
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);







// Dans votre useEffect qui charge les stores
useEffect(() => {
  const fetchStores = async () => {
    try {
      const data = await getUserStores();
      console.log("Fetched Stores:", data);
      if (data.length > 0) {
        const storeData = data[0];
        setStore(storeData);
       // setProgram(storeData.loyaltyProgram || null);
        
        // Initialiser le formData avec le magasin_id
        setFormData(prev => ({
          ...prev,
          magasin_id: storeData.id
        }));
      }
    } catch (err) {
      setError('Erreur lors du chargement des magasins');
    } finally {
      setLoading(false);
    }
  };

  fetchStores();
}, []);

  if (loading) return <div>Chargement...</div>;
  if (error) return <div>{error}</div>;
//   }, [data, 
// 
// fetchError]);





// create , update delete


// create program
const createLoyaltyProgram = async (programData: LoyaltyProgramCreateDTO): Promise<{
  message: string;
  loyaltyProgram: LoyaltyProgram;
}> => {
  try {
    const response = await axios.post(
      `${API_URL}/api/loyalty-programs`, 
      programData,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('authToken')}`
        }
      }
    );
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Erreur lors de la création du programme');
  }
};

const handleCreate = async () => {
  if (!store?.id) {
    console.error("Aucun magasin sélectionné");
    return;
  }

  try {
    const programData: LoyaltyProgramCreateDTO = {
      magasin_id: store.id.toString(),
      seuil_points: formData.seuil_points,
      montant_declenchement: formData.montant_declenchement,
      points_attribues: formData.points_attribues,
      date_debut: new Date().toISOString(),
      date_fin: formData.date_fin,
      description: formData.description,
      nom: formData.nom,
      actif: true
    };

    const response = await createLoyaltyProgram(programData);
    
    setIsCreateDialogOpen(false);
    setProgram({
      ...response.loyaltyProgram,
      createdAt: response.loyaltyProgram.createdAt || new Date().toISOString(),
      updatedAt: response.loyaltyProgram.updatedAt || new Date().toISOString(),
    });
    
    // Réinitialiser le formulaire
    setFormData({
      magasin_id: store.id,
      seuil_points: 0,
      montant_declenchement: 0,
      points_attribues: 0,
      date_debut: new Date().toISOString(),
      date_fin: undefined,
      description: '',
      actif: true,
      nom: '',
    });

    console.log('Programme créé avec succès:', response.message);

  } catch (error: any) {
    console.error('Erreur lors de la création:', error.message);
  }
};


// const handleCreate = () => {
//   if (!store?.id) {
//     // toast({
//     //   variant: "destructive",
//     //   title: "Erreur",
//     //   description: "Aucun magasin sélectionné",
//     // });
//     return;
//   }

//   const programData: LoyaltyProgramCreateDTO = {
//     ...formData,
//     magasin_id: store.id.toString(),
//     date_debut: new Date().toISOString(),
//     actif: true
//   };

//   createProgramMutation.mutate(programData, {
//     onSuccess: (data) => {
//       setIsCreateDialogOpen(false);
//       setProgram(data.loyaltyProgram);
//       // toast({
//       //   variant: "default",
//       //   title: "Succès",
//       //   description: data.message,
//       // });
//       setFormData({
//         magasin_id: store.id,
//         seuil_points: 0,
//         montant_declenchement: 0,
//         points_attribues: 0,
//         date_debut: new Date().toISOString(),
//         date_fin: undefined,
//         description: '',
//         actif: true,
//         nom: '',
//       });
//     },
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     onError: (error: any) => {
//       // toast({
//       //   variant: "destructive",
//       //   title: "Erreur",
//       //   description: error.message || "Échec de la création du programme",
//       // });
//     }
//   });
// };

// const handleUpdate = () => {
//   if (!currentProgram) return;

//   updateProgramMutation.mutate({
//     id: currentProgram.id.toString(),
//     data: formData
//   }, {
//     onSuccess: (data) => {
//       setCurrentProgram(null);
//       setIsEditDialogOpen(false);
//       setProgram(data.loyaltyProgram);
//       // toast({
//       //   variant: "default",
//       //   title: "Succès",
//       //   description: data.message,
//       // });
//     },
//     onError: (error) => {
//       // toast({
//       //   variant: "destructive",
//       //   title: "Erreur",
//       //   description: error.message || "Échec de la mise à jour du programme",
//       // });
//     }
//   });
// };

// const handleDelete = (programId: string) => {
//   deleteProgramMutation.mutate(programId, {
//     onSuccess: () => {
//       setProgram(null);
//       // toast({
//       //   variant: "default",
//       //   title: "Succès",
//       //   description: "Programme supprimé avec succès",
//       // });
//     },
//     onError: (error) => {
//       // toast({
//       //   variant: "destructive",
//       //   title: "Erreur",
//       //   description: error.message || "Échec de la suppression du programme",
//       // });
//     }
//   });
// };

// const toggleProgramStatus = (programId: string, currentStatus: boolean) => {
//   if (!programId) return;

//   updateProgramMutation.mutate({
//     id: programId,
//     data: { actif: !currentStatus }
//   }, {
//     onSuccess: (data) => {
//       // setProgram({currentProgram});
//       // toast({
//       //   variant: "default",
//       //   title: "Succès",
//       //   description: `Statut du programme mis à jour: ${data.loyaltyProgram.actif ? 'Actif' : 'Inactif'}`,
//       // });
//     },
//     onError: (error) => {
//       // toast({
//       //   variant: "destructive",
//       //   title: "Erreur",
//       //   description: error.message || "Échec de la modification du statut",
//       // });
//     }
//   });
// };


 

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
        {store && (
          <Card className="mb-8">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle>Informations du Magasin</CardTitle>
              <Button variant="outline" size="sm" onClick={() => useRouter().push('/admin/store-settings')}>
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
                  <TableHead>Montant Déclenchement</TableHead>
                  <TableHead>Points Attribués</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Date de Début</TableHead>
                  <TableHead>Date de Fin</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
             <TableBody>
  {programs ? (
    <TableRow key={programs.id}>
      <TableCell className="font-medium">{programs.nom}</TableCell>
      <TableCell>{programs.montant_declenchement}€</TableCell>
      <TableCell>{programs.points_attribues}</TableCell>
      <TableCell>{programs.description || 'Aucune description'}</TableCell>
      <TableCell>
        {new Date(programs.date_debut).toLocaleDateString()}
      </TableCell>
      <TableCell>
        {programs.date_fin ? new Date(programs.date_fin).toLocaleDateString() : 'Indéfinie'}
      </TableCell>
      <TableCell>
        <Badge variant={programs.actif ? 'default' : 'secondary'}>
          {programs.actif ? 'Actif' : 'Inactif'}
        </Badge>
      </TableCell>
      <TableCell>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => programs.actif !== undefined && console.log(programs.id.toString(), programs.actif)}
        >
          {programs.actif ? (
            <ToggleRight className="h-5 w-5 text-green-500" />
          ) : (
            <ToggleLeft className="h-5 w-5 text-gray-400" />
          )}
        </Button>
      </TableCell>
      <TableCell>
        <div className="flex space-x-2">
          <Dialog
            open={isEditDialogOpen}
            onOpenChange={(open) => {
              if (open) {
                setCurrentProgram(programs);
                setFormData({
                  magasin_id: programs.magasin_id.toString(),
                  seuil_points: programs.seuil_points,
                  montant_declenchement: programs.montant_declenchement,
                  points_attribues: programs.points_attribues,
                  date_debut: programs.date_debut,
                  date_fin: programs.date_fin,
                  description: programs.description || '',
                  actif: programs.actif,
                  nom: programs.nom || '',
                });
              } else {
                setCurrentProgram(null);
              }
              setIsEditDialogOpen(open);
            }}
          >
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm">
                <Edit className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            {/* ... reste du dialogue ... */}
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
                  Cette action supprimera définitivement le programme "{programs.nom}".
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction 
                  className="bg-red-600 hover:bg-red-700"
                  onClick={() =>console.log(programs.id.toString())}
                >
                  Supprimer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </TableCell>
    </TableRow>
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
              {programs ? 1 : 0} programme(s) affiché(s)
            </div>
          </CardFooter>
        </Card>
      </main>
    </div>
  )
}
