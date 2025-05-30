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
import { mainColor } from '@/utils/colors';

// Schema de validation
const removePointsSchema = z.object({
  points: z.number().min(10, "Le retrait minimum est de 10 points"),
});

type RemovePointsFormData = z.infer<typeof removePointsSchema>;

interface QRCodeResponse {
  data: {
    userId: string;
    hash: string;
    nom: string;
    email: string;
    timestamp: string;
  };
}

export default function RemovePointsPage() {
  // États
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(true);
  const [scannedQRData, setScannedQRData] = useState<QRCodeResponse['data'] | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cameraPermission, setCameraPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [storeData, setStoreData] = useState<Store[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [points, setPoints] = useState<number>(0);

  // Initialisation du formulaire
  const form = useForm<RemovePointsFormData>({
    resolver: zodResolver(removePointsSchema),
    defaultValues: {
      points: 0,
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
        setStoreData(storeRes.data);
        setSelectedStoreId(storeRes.data[0]?.id?.toString() || "");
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

  // Fonction pour retirer des points
  const removePointsByQRCode2 = async (params: {
    qrData: QRCodeResponse['data'];
    points: number;
    magasin_id: string;
  }) => {
    console.log("Données a envoyer:", params);
    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/points/remove-by-qrcode`,
        {
          qrData: params.qrData,
          points: params.points,
          magasin_id: params.magasin_id,
        },
        axiosConfig()
      );

      toast.success("Points retirés avec succès", {
        description: `${response.data.data.points_removed} points ont été retirés. Nouveau solde: ${response.data.data.new_balance} points`,
      });
      
      form.reset();
      setScannedQRData(null);
    } catch (err: any) {
      const errorMsg = err.response?.data?.message + (err.response?.data?.error_code ? ` (Code erreur: ${err.response.data.error_code})` : "") || "Erreur lors du retrait des points";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };
  const removePointsByQRCode = async (params: {
    qrData: QRCodeResponse['data'];
    points: number;
    magasin_id: string;
    raison?: string;
  }) => {
    console.log("Données a envoyer:", params);
    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/points/remove-by-qrcode`,
        {
          qrData: params.qrData,
          points: params.points,
          magasin_id: params.magasin_id,
          raison: params.raison || 'Retrait de points'
        },
        axiosConfig()
      );
      
      // La requête a réussi, on affiche le succès
      toast.success("Points retirés avec succès", {
        description: `${response.data.data.points_removed} points ont été retirés. Nouveau solde: ${response.data.data.new_balance} points`,
      });
      
      form.reset();
      setScannedQRData(null);
      setError(null);
      
    } catch (err: any) {
      console.error('Erreur détaillée:', err);
      const errorMsg = err.response?.data?.message || "Erreur lors du retrait des points";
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
        case 'INSUFFICIENT_POINTS':
          displayMessage = "Solde de points insuffisant";
          break;
        case 'MINIMUM_POINTS_REQUIRED':
          displayMessage = "Le client doit avoir un minimum de 10 points pour effectuer un retrait";
          break;
      }
      
      setError(displayMessage);
      toast.error(displayMessage);
    } finally {
      setIsSubmitting(false);
    }
  }; 
  // Soumission du formulaire
  const onSubmit = (data: RemovePointsFormData) => {
    if (!scannedQRData) {
      toast.error("Veuillez scanner un QR code avant de soumettre");
      return;
    }

    removePointsByQRCode({
      qrData: scannedQRData,
      points: data.points,
      magasin_id: selectedStoreId,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4 flex flex-col items-center">
      {/* Header stylé */}
      <div className="w-full max-w-md text-center mb-8">
        <h1 className={`text-4xl font-extrabold text-[${mainColor}] mb-2`}>POINTS-</h1>
        <p className="text-gray-500">Retrait de points en 1 scan</p>
      </div>

      {/* Carte principale */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-red-100">
        {/* Bandeau */}
        <div className={`bg-[${mainColor}] p-4 text-white text-center`}>
          <Scan className="h-6 w-6 mx-auto mb-2" />
          <h2 className="text-xl font-bold">Scanner & Retirer</h2>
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
                      : `bg-[${mainColor}] hover:from-[${mainColor}] hover:to-[${mainColor}] text-white`
                  }`}
                >
                  <div className="flex flex-col items-center space-y-3">
                    <span className="text-xl font-bold tracking-wide">
                      {scannedQRData 
                        ? '✅ QR Code Validé!' 
                        : '📸 Scanner le QR Code'}
                    </span>
                    <span className="text-sm opacity-90">
                      {scannedQRData 
                        ? 'Prêt pour le retrait' 
                        : 'Cliquez pour démarrer'}
                    </span>
                  </div>
                </Button>
              </div>

              {scannedQRData && (
                <div className="space-y-6">
                  {/* Informations du client */}
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold mb-2">Client scanné:</h3>
                    <p className="text-gray-600">Nom: {scannedQRData.nom}</p>
                    <p className="text-gray-600">Email: {scannedQRData.email}</p>
                  </div>

                  {/* Sélection du magasin */}
                  <div>
                    <FormLabel>Magasin</FormLabel>
                    <Select
                      value={selectedStoreId}
                      onValueChange={setSelectedStoreId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez un magasin" />
                      </SelectTrigger>
                      <SelectContent>
                        {storeData.map((store) => (
                          <SelectItem key={store.id} value={store.id.toString()}>
                            {store.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Nombre de points à retirer */}
                  <FormField
                    control={form.control}
                    name="points" 
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Points à retirer</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            disabled
                            {...field}
                            value={10}
                            onChange={(e) => {
                              field.onChange(10);
                              setPoints(10);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Bouton de soumission */}
                  <Button
                    type="submit"
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Retrait en cours...
                      </>
                    ) : (
                      'Retirer les points'
                    )}
                  </Button>
                </div>
              )}
            </form>
          </Form>
        </div>
      </div>

      {/* Modal du scanner QR */}
      <Dialog open={isQRScannerOpen} onOpenChange={setIsQRScannerOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Scanner le QR code</DialogTitle>
            <DialogDescription>
              Placez le QR code du client dans le cadre de la caméra
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center space-x-2">
            <div className="grid flex-1 gap-2">
              <QRScanner 
                isOpen={isQRScannerOpen} 
                onClose={() => setIsQRScannerOpen(false)} 
                onScanSuccess={handleQRScanSuccess}
              />
            </div>  
          </div>
          <DialogFooter className="sm:justify-start">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsQRScannerOpen(false)}
            >
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

