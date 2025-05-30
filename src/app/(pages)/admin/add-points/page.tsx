'use client';
import { useState, useEffect, JSX } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import QRScanner from '@/components/client/QRScanner';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter, 
  DialogDescription 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { toast } from "sonner";
import { Loader2, Scan } from 'lucide-react';
import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import { Store } from '@/types/types.interface';

// Schema de validation
const addPointsSchema = z.object({
  montant: z.number().min(0.01, "Le montant doit être supérieur à 0"),
  //magasin_id: z.string().min(1, "Sélectionnez un magasin"),
});

type AddPointsFormData = z.infer<typeof addPointsSchema>;

interface QRCodeResponse {
  data: {
    userId: string;
    hash: string;
    nom: string;
    email: string;
    timestamp: string;
  };
}

export default function AddPointsPage() {
  // États
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(true);
  const [scannedQRData, setScannedQRData] = useState<QRCodeResponse['data'] | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cameraPermission, setCameraPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [storeData, setStoreData] = useState<Store[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
const [montant, setMontant] = useState<number>(0);
  // Initialisation du formulaire
  const form = useForm<AddPointsFormData>({
    resolver: zodResolver(addPointsSchema),
    defaultValues: {
      montant: 0,
      //magasin_id: "",
    },
  });

  // Récupération des données initiales
  useEffect(() => {
    const fetchUserAndStores = async () => {
      try {
        // Récupérer les infos utilisateur
        const userResponse = await axios.get(`${API_URL}/api/auth/me`, axiosConfig());
        const userData = userResponse.data.user;
        localStorage.setItem("userId", userData.id);

        // Récupérer les magasins de l'utilisateur
        const storeRes = await axios.get(`${API_URL}/api/stores/user/${userData.id}`, axiosConfig());
        //if (Array.isArray(storeRes.data) && storeRes.data.length > 0) {
          setStoreData(storeRes.data);
          console.log("Magasins de l'utilisateur:", storeRes.data);
          setSelectedStoreId(storeRes.data[0]?.id?.toString() || "");
          console.log("Magasins récupérés:", storeRes.data.map((store: Store) => store.id));
       // }
      } catch (err) {
        console.error("Erreur lors de la récupération des données:", err);
        if (axios.isAxiosError(err) && err.response?.data?.message) {
          setError(err.response.data.message);
          toast.error(err.response.data.message);
        } else {
          setError("Erreur lors du chargement des données");
          toast.error("Erreur lors du chargement des données");
        }
      }
    };

    fetchUserAndStores();
  }, []);

  // Vérification des permissions caméra
  useEffect(() => {
    const checkCameraPermission = async () => {
      try {
        if (navigator.permissions) {
          const permissionStatus = await navigator.permissions.query({ name: 'camera' as any });
          setCameraPermission(permissionStatus.state);
          permissionStatus.onchange = () => {
            setCameraPermission(permissionStatus.state);
          };
        }
      } catch (error) {
        console.warn("Permission API not supported");
      }
    };

    checkCameraPermission();
  }, []);

  // Gestion du scan QR
  const handleQRScanSuccess = (qrData: string) => {
    try {
      const qrDataJson = JSON.parse(qrData) as QRCodeResponse;
      setScannedQRData(qrDataJson.data);
      console.log("QR Code scanné:", qrDataJson.data);
      toast.success("QR code scanné avec succès", {
        description: `Nom utilisateur: ${qrDataJson.data?.nom}`,
      });
      setIsQRScannerOpen(false);
    } catch (error) {
      toast.error("Format de QR code invalide");
      setScannedQRData(null);
    }
  };

  const handleOpenScanner = () => {
    if (cameraPermission === 'denied') {
      toast.error("Veuillez autoriser l'accès à la caméra dans les paramètres de votre navigateur");
      return;
    }
    setIsQRScannerOpen(true);
  };

  // Fonction pour ajouter des points
  // const addPointsByQRCode = async (params: {
  //   qrData: QRCodeResponse['data'];
  //   montant: number;
  //   magasin_id: string;
  // }) => {
  //   console.log("Données a envoyer:", params);
  //   setIsSubmitting(true);
  //   try {
  //     const response = await axios.post(
  //       `${API_URL}/api/points/add-by-qrcode`,
  //       {
  //         qrData: params.qrData,
  //         montant: params.montant,
  //         magasin_id: params.magasin_id,
  //         points: Math.floor(params.montant),
  //       },
  //       axiosConfig()
  //     );
      
  //     // La requête a réussi, on affiche le succès
  //     toast.success("Points ajoutés avec succès", {
  //       description: `${response.data.data.data.points_added} points ont été attribués`,
  //     });
      
  //     form.reset();
  //     setScannedQRData(null);
  //     setError(null); // On réinitialise l'erreur
      
  //   } catch (err: any) {
  //     const errorMsg = err.response?.data?.message || "Erreur lors de l'ajout des points";
  //     setError(errorMsg);
  //     toast.error(errorMsg);
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // };



  const addPointsByQRCode = async (params: {
    qrData: QRCodeResponse['data'];
    montant: number;
    magasin_id: string;
  }) => {
    console.log("Données a envoyer:", params);
    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/points/add-by-qrcode`,  // Removed duplicate 'api'
        {
          qrData: params.qrData,
          montant: params.montant,
          magasin_id: params.magasin_id
        },
        axiosConfig()
      );
      
      // La requête a réussi, on affiche le succès
      toast.success("Points ajoutés avec succès", {
        description: `${response.data.data.points_added} points ont été attribués. Nouveau solde: ${response.data.data.new_balance} points`,
      });
      
      form.reset();
      setScannedQRData(null);
      setError(null);
      
    } catch (err: any) {
      console.error('Erreur détaillée:', err);
      const errorMsg = err.response?.data?.message || "Erreur lors de l'ajout des points";
      const errorCode = err.response?.data?.error_code;
      
      // Gestion des erreurs spécifiques
      let displayMessage = errorMsg;
      switch(errorCode) {
        case 'UNAUTHORIZED_STORE':
          displayMessage = "Vous n'êtes pas autorisé à gérer les points pour ce magasin";
          break;
        case 'USER_NOT_FOUND':
          displayMessage = "Utilisateur non trouvé";
          break;
        case 'qrcodeinvalid':
          displayMessage = "QR code invalide ou expiré";
          break;
      }
      
      setError(displayMessage);
      toast.error(displayMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Soumission du formulaire
  const onSubmit = (data: AddPointsFormData) => {
    if (!scannedQRData) {
      toast.error("Veuillez scanner un QR code avant de soumettre");
      return;
    }

    addPointsByQRCode({
      qrData: scannedQRData,
      montant: data.montant,
      magasin_id: selectedStoreId,
    });
  };

  // return (
  //   <main className="container mx-auto p-4 max-w-2xl">
  //     <h1 className="text-2xl font-bold mb-6">Ajouter des Points</h1>
      
  //     <div className="bg-white rounded-lg shadow p-6">
  //       <Form {...form}>
  //         <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
  //           <div className="space-y-4">
  //             <div>
  //               <Button 
  //               type="button" 
  //               onClick={handleOpenScanner}
  //               size="lg"
  //               className="w-full sm:w-auto bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
  //               >
  //               <Scan className="mr-2 h-5 w-5" />
  //               {scannedQRData ? "QR Code scanné" : "Scanner le QR Code"}
  //               </Button>
  //             {scannedQRData && (
  //               <p className="mt-2 text-sm text-green-600">
  //               Utilisateur scanné: ID {scannedQRData.userId}
  //               </p>
  //             )}
  //             </div>

  //             <FormField
  //             control={form.control}
  //             name="montant"
  //             render={({ field }) => (
  //               <FormItem>
  //               <FormLabel>Montant (€)</FormLabel>
  //               <FormControl>
  //                 <Input
  //                 type="number"
  //                 step="1"
  //                 min="0"
  //                 {...field}
  //                 onChange={(e) => {setMontant(parseFloat(e.target.value) || 0); field.onChange(parseFloat(e.target.value) || 0)}}
  //                 />
  //               </FormControl>
  //               <FormMessage />
  //               <p className="text-sm text-muted-foreground mt-1">
  //                 {form.watch("montant") > 0
  //                 ? `Points à attribuer: ${Math.floor(form.watch("montant"))} (1€ = 1 point)`
  //                 : "Le montant détermine le nombre de points"}
  //               </p>
  //               </FormItem>
  //             )}
  //             />
  // <p className="text-sm text-muted-foreground mt-1">
  //               Magasin sélectionné: {storeData.find(store => store.id.toString() === selectedStoreId)?.nom || "Aucun"}
  //             </p>

             
  //           </div>

  //           <Button 
  //             type="submit" 
  //             className="w-full"
  //             disabled={isSubmitting || !scannedQRData}
  //           >
  //             {isSubmitting ? (
  //               <>
  //                 <Loader2 className="mr-2 h-4 w-4 animate-spin" />
  //                 En cours...
  //               </>
  //             ) : (
  //               "Ajouter les points"
  //             )}
  //           </Button>
  //         </form>
  //       </Form>
  //     </div>

  //     <Dialog open={isQRScannerOpen} onOpenChange={setIsQRScannerOpen}>
  //       <DialogContent className="sm:max-w-[425px]">
  //         <DialogHeader>
  //           <DialogTitle className="flex items-center gap-2">
  //             <Scan className="h-5 w-5" />
  //             Scanner le QR Code
  //           </DialogTitle>
  //           <DialogDescription>
  //             Pointez la caméra vers le QR code du client
  //           </DialogDescription>
  //         </DialogHeader>
  //         <QRScanner
  //           isOpen={isQRScannerOpen}
  //           onClose={() => setIsQRScannerOpen(false)}
  //           onScanSuccess={handleQRScanSuccess}
  //         />
  //         <DialogFooter>
  //           <Button variant="outline" onClick={() => setIsQRScannerOpen(false)}>
  //             Annuler
  //           </Button>
  //         </DialogFooter>
  //       </DialogContent>
  //     </Dialog>
  //   </main>
  // );

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4 flex flex-col items-center">
      {/* Header stylé */}
      <div className="w-full max-w-md text-center mb-8">
        <h1 className="text-4xl font-extrabold text-[#2093d1] mb-2">POINTS+</h1>
        <p className="text-gray-500">Attribue des points en 1 scan</p>
      </div>

      {/* Carte principale bleue */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-blue-100">
        {/* Bandeau bleu */}
        <div className="bg-gray-600 p-4 text-white text-center">
          <Scan className="h-6 w-6 mx-auto mb-2" />
          <h2 className="text-xl font-bold">Scanner & Attribuer</h2>
        </div>

        <div className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Bouton de scan géant */}
              <div className="text-center">
                <Button 
                  type="button" 
                  onClick={() => setIsQRScannerOpen(true)}
                  className={`w-full py-8 rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg ${
                  scannedQRData 
                    ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-600 hover:to-green-600 text-white' 
                    : 'bg-gradient-to-r from-[#2093d1] to-[#1a7bb3] hover:from-[#1a7bb3] hover:to-[#2093d1] text-white'
                  }`}
                >
                  <div className="flex flex-col items-center space-y-3">
                  {/* <div className={`p-3 rounded-full ${
                    scannedQRData 
                    ? 'bg-green-400/20' 
                    : 'bg-white/20'
                  }`}>
                    <Scan className="h-8 w-8 text-white animate-pulse" />
                  </div> */}
                  <span className="text-xl font-bold tracking-wide">
                    {scannedQRData 
                    ? '✅ QR Code Validé!' 
                    : '📸 Scanner le QR Code'}
                  </span>
                  <span className="text-sm opacity-90">
                    {scannedQRData 
                    ? 'Prêt pour attribution' 
                    : 'Cliquez pour démarrer'}
                  </span>
                  </div>
                </Button>
              </div>
              {scannedQRData && (
                <>
                  <p className="text-sm font-medium text-[#2093d1]">
                    <span className="font-bold text-gray-500">Nom:</span> {scannedQRData ? scannedQRData.nom : 'Nom utilisateur non trouvé'}
                  </p>
                  <p className="text-sm font-medium text-[#2093d1]">
                    <span className="font-bold text-gray-500">Email:</span> {scannedQRData ? scannedQRData.email : 'Email utilisateur non trouvé'}
                  </p>
                </>
              )}

              {/* Champ montant - version lolifiée */}
              <FormField
                control={form.control}
                name="montant"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between mb-2">
                      <FormLabel className="text-[#2093d1] font-medium">Montant (€)</FormLabel>
                      <span className="text-xs bg-gray-400 text-white px-2 py-1 rounded-full">
                        ✨ 20€ = 1 point
                      </span>
                    </div>
                    <FormControl>
                      <Input
                        type="number"
                        step="1"
                        min="1"
                        className="text-center text-2xl font-bold h-16 border-2 border-gray-400 focus:border-[#2093d1]"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage className="text-red-500 font-medium" />
                    <div className="mt-2 text-center">
                      <span className="inline-block bg-gray-400  text-white px-3 py-1 rounded-full text-sm">
                        ➕ {field.value/20 || 0} points à attribuer
                      </span>
                    </div>
                  </FormItem>
                )}
              />

              {/* Bouton de validation - version extra lolifiée */}
              <Button 
                type="submit" 
                className={`w-full py-6 rounded-xl text-lg font-bold transition-all ${!scannedQRData ? 
                  'bg-gray-300 text-gray-500 cursor-not-allowed' : 
                  'bg-[#2093d1] hover:bg-[#2093d1] shadow-lg transform hover:scale-105'}`}
                disabled={isSubmitting || !scannedQRData}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                    <span className="text-xl">Envoi en cours...</span>
                  </>
                ) : (
                  <span className="text-xl">🏆 Valider l'attribution</span>
                )}
              </Button>
            </form>
          </Form>
        </div>
      </div>

      {/* Scanner modale stylée */}
      <QRScanner 
        isOpen={isQRScannerOpen} 
        onClose={() => setIsQRScannerOpen(false)} 
        onScanSuccess={handleQRScanSuccess}
      />

      {/* Petit footer fun */}
      <div className="mt-8 text-center text-blue-400 text-sm">
        <p>✨ Scan • Valide • Points ✨</p>
      </div>
    </div>
  );

}

