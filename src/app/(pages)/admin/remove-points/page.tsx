'use client';
import { useState, useEffect } from 'react';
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
import { Loader2, Scan, ArrowLeft, User, MinusCircle, Building2 } from 'lucide-react';
import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import { Store } from '@/types/types.interface';
import { colors } from '@/utils/colors';
import { motion } from 'framer-motion';

// Schema de validation
const removePointsSchema = z.object({
  points: z.number().min(1, "Le nombre de points doit être supérieur à 0"),
 // raison: z.string().min(1, "Veuillez indiquer une raison"),
   magasin_id: z.string().min(1, "Sélectionnez un magasin"),
});
const removePointsSchemaSKU = z.object({
  points: z.number().min(1, "Le nombre de points doit être supérieur à 0"),
  sku: z.string(),
 // magasin: z.string().min(1, "Sélectionnez un magasin"),
});
type RemovePointsFormData = z.infer<typeof removePointsSchema>;
type RemovePointsFormDataSku = z.infer<typeof removePointsSchemaSKU>;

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
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(true);
  const [scannedQRData, setScannedQRData] = useState<QRCodeResponse['data'] | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cameraPermission, setCameraPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [storeData, setStoreData] = useState<Store | null>(null);
  const [selectedStoreId, setSelectedStoreId] = useState<string|null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userPoints, setUserPoints] = useState<number>(0);

  const form = useForm<RemovePointsFormData>({
    resolver: zodResolver(removePointsSchema),
    defaultValues: {
      points: 10,
     // raison: "",
      // magasin_id: "",
    },
  });
  const formSku = useForm<RemovePointsFormDataSku>({
    resolver: zodResolver(removePointsSchemaSKU),
    defaultValues: {
      points: 10,
     // raison: "",
      // magasin_id: "",
    },
    // ,
    // defaultValues:{
    //   montant:0,
    //   sku: 'AA0000',
    //   magasin:"",
    // }
  })
  //fetchUserAndStores
  useEffect(() => {
    const fetchUserAndStores = async () => {
      try {
        const userResponse = await axios.get(`${API_URL}/api/auth/me`, axiosConfig());
        const userData = userResponse.data.user;
        localStorage.setItem("userId", userData.id);

        const storeRes = await axios.get(`${API_URL}/api/stores/user/${userData.id}`, axiosConfig());
        
        if (storeRes.data.length > 0) {
          // Sélectionner le magasin dont l'admin_id correspond à l'utilisateur actuel
          const userStore = storeRes.data.find((store: Store) => store.admin_id === userData.id);
          setStoreData(userStore);
          console.log("current store:",userStore, "/n id:", userStore.id);
          setSelectedStoreId(userStore.id.toString());
          form.setValue('magasin_id', userStore.id.toString());
        }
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
// VALIDER LE SCAN
  const handleQRScanSuccess = async (qrData: string) => {
    try {
      const qrDataJson = JSON.parse(qrData) as QRCodeResponse;
      setScannedQRData(qrDataJson.data);
      
      // Récupérer les points de l'utilisateur
      const pointsResponse = await axios.get(
        `${API_URL}/api/users/${qrDataJson.data.userId}/points`,
        axiosConfig()
      );
      setUserPoints(pointsResponse.data.totalPoints);
      
      toast.success("QR code scanné avec succès", {
        description: `Nom utilisateur: ${qrDataJson.data?.nom}`,
      });
      setIsQRScannerOpen(false);
    } catch (error) {
      toast.error("Format de QR code invalide");
      setScannedQRData(null);
    }
  };
// OUVRIR LE SCAN
  const handleOpenScanner = () => {
    if (cameraPermission === 'denied') {
      toast.error("Veuillez autoriser l'accès à la caméra dans les paramètres de votre navigateur");
      return;
    }
    setIsQRScannerOpen(true);
  };
//ONSUBMIT FUNCTIONS
  const onSubmit = async (data: RemovePointsFormData) => {
    if (!scannedQRData) {
      toast.error("Veuillez d'abord scanner un QR code");
      return;
    }

    if (data.points > userPoints) {
      toast.error("Le client n'a pas assez de points");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/points/remove-by-qrcode`,
        {
          qrData: scannedQRData,
          points: data.points,
          magasin_id: selectedStoreId,
          raison: 'Remise',
        },
        axiosConfig()
      );

      toast.success("Points retirés avec succès", {
        description: `${data.points} points ont été retirés`,
      });

      form.reset();
      setScannedQRData(null);
      setUserPoints(0);
    } catch (err) {
      const errorMsg = axios.isAxiosError(err) 
        ? err.response?.data?.message || "Erreur lors du retrait des points"
        : "Une erreur inattendue s'est produite";
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmitSKU = async (data:RemovePointsFormDataSku) =>{
    // if (data.points > userPoints) {
    //   toast.error("Le client n'a pas assez de points");
    //   return;
    // }
    setIsSubmitting(true);
   selectedStoreId === null? setSelectedStoreId(storeData?.id.toString() || ''): console.log('.')
    try {
      await removePointsBySKU({
        sku: data.sku,
        points: data.points,
        magasin_id: selectedStoreId || storeData?.id || '',
        raison: 'Retrait de points'
      });
      
      formSku.reset();
      setUserPoints(0);
    } catch (err) {
      const errorMsg = axios.isAxiosError(err) 
        ? err.response?.data?.message || "Erreur lors du retrait des points"
        : "Une erreur inattendue s'est produite";
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
    };


// Fonction pour retirer des points via SKU
const removePointsBySKU = async (params: {
  sku: string;
  points: number;
  magasin_id: string;
  raison?: string;
}) => {
  console.log("Données à envoyer:", params);
  setIsSubmitting(true);
  try {
    const response = await axios.post(
      `${API_URL}/api/points/remove-by-sku`,
      {
        sku: params.sku,
        points: params.points,
        magasin_id: params.magasin_id || selectedStoreId,
        raison: params.raison || 'Retrait de points'
      },
      axiosConfig()
    );
    
    // La requête a réussi, on affiche le succès
    toast.success("Points retirés avec succès", {
      description: `${response.data.data.points_removed} points ont été retirés de ${response.data.data.user.nom} ${response.data.data.user.prenom}.`,
    });
    
    form.reset();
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
        displayMessage = "Utilisateur non trouvé avec ce SKU";
        break;
      case 'INVALID_SKU':
        displayMessage = "SKU invalide";
        break;
      case 'INSUFFICIENT_POINTS':
        displayMessage = "Solde de points insuffisant";
        break;
      case 'MINIMUM_POINTS_REQUIRED':
        displayMessage = "Le solde de points doit être d'au moins 10 points pour effectuer un retrait";
        break;
    }
    
    setError(displayMessage);
    toast.error(displayMessage);
  } finally {
    setIsSubmitting(false);
  }
};


  const [typeQR, setTypeQR]=useState(true)
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white">
     
     {/* ======================header =============== */}
       <div className="w-full bg-white border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center space-x-4 py-4">
            <button
              onClick={() => setTypeQR(true)}
              className={`flex-1 sm:flex-none px-6 py-2 rounded-full text-sm font-medium transition-all ${
                typeQR 
                  ? 'bg-[#F25828] text-white shadow-sm' 
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              Retirer avec QR Code
            </button>
            <button
              onClick={() => setTypeQR(false)}
              className={`flex-1 sm:flex-none px-6 py-2 rounded-full text-sm font-medium transition-all ${
                !typeQR 
                  ? 'bg-[#F25828] text-white shadow-sm' 
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              Retirer avec SKU
            </button>
          </div>
        </div>
      </div>


      {/*  =========================qrcode================= */}
      {typeQR && <><div className="container mx-auto p-4 sm:p-6 space-y-6">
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
                Retirer des points
              </h1>
              <p className="text-sm mt-1" style={{ color: colors.gray }}>
                Scannez un QR code client pour retirer des points
              </p>
            </div>
          </div>
        </motion.div>

        {/* Contenu principal */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Section Scanner */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.orange}20` }}>
                <Scan className="h-5 w-5" style={{ color: colors.orange }} />
              </div>
              <h2 className="text-lg font-semibold" style={{ color: colors.darkGray }}>
                Scanner un QR Code
              </h2>
            </div>

            {scannedQRData ? (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-green-50 border border-green-100">
                  <div className="flex items-start gap-3">
                    <User className="h-5 w-5 mt-1 text-green-600" />
                    <div>
                      <p className="font-medium text-green-900">{scannedQRData.nom}</p>
                      <p className="text-sm text-green-600">{scannedQRData.email}</p>
                      <p className="text-sm font-medium mt-2 text-green-800">
                        Points disponibles : {userPoints}
                      </p>
                    </div>
                  </div>
                </div>
                <Button 
                  onClick={handleOpenScanner}
                  variant="outline"
                  className="w-full"
                >
                  Scanner un autre code
                </Button>
              </div>
            ) : (
              <Button 
                onClick={handleOpenScanner} 
                className="w-full h-32 flex flex-col gap-3"
                variant="outline"
                style={{ borderColor: colors.orange, color: colors.orange }}
              >
                <Scan className="h-6 w-6" />
                <span>Cliquez pour scanner</span>
              </Button>
            )}
          </motion.div>

          {/* Section Formulaire */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.orange}20` }}>
                <MinusCircle className="h-5 w-5" style={{ color: colors.orange }} />
              </div>
              <h2 className="text-lg font-semibold" style={{ color: colors.darkGray }}>
                Détails du retrait
              </h2>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="points"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel style={{ color: colors.darkGray }}>Points à retirer</FormLabel>
                      <FormControl>
                        <Input
                          // type="number"
                          // min="1"
                          max={userPoints}
                          placeholder="0"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          className="border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                        />
                      </FormControl>
                      {userPoints > 0 && (
                        <p className="text-sm" style={{ color: colors.gray }}>
                          Maximum : {userPoints} points
                        </p>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* <FormField
                  control={form.control}
                  name="raison"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel style={{ color: colors.darkGray }}>Raison du retrait</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ex: Utilisation pour une récompense"
                          {...field}
                          className="border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                /> */}

                <FormField
                  control={form.control}
                  name="magasin_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel style={{ color: colors.darkGray }}>Magasin</FormLabel>
                      <FormLabel style={{ color: colors.darkGray }}>{storeData?.nom}</FormLabel>
                      {/* <Select
                        value={field.value}
                        onValueChange={(value) => {
                          field.onChange(value);
                          setSelectedStoreId(value);
                        }}
                      >
                        <SelectTrigger className="border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]">
                          <SelectValue placeholder="Sélectionnez un magasin" />
                        </SelectTrigger>
                        <SelectContent>
                         
                            <SelectItem key={store.id} value={store.id.toString()}>
                              {store.nom}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select> */}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || !scannedQRData}
                  style={{ 
                    backgroundColor: colors.orange,
                    color: 'white',
                    opacity: (!scannedQRData || isSubmitting) ? 0.5 : 1
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Retrait en cours...
                    </>
                  ) : (
                    'Retirer les points'
                  )}
                </Button>
              </form>
            </Form>
          </motion.div>
        </div>
      </div>
      {/* QR Scanner Dialog */}
      <QRScanner
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        onScanSuccess={handleQRScanSuccess}
      /></>}
{/* ==================================sku ================ */}

{!typeQR && (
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
            Retirer des points
          </h1>
          <p className="text-sm mt-1" style={{ color: colors.gray }}>
            Entrez le SKU du client pour retirer des points
          </p>
        </div>
      </div>
    </motion.div>

    {/* Contenu principal */}
    <div className="grid md:grid-cols-2 gap-6">
      {/* Section Formulaire SKU */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.orange}20` }}>
            <Building2 className="h-5 w-5" style={{ color: colors.orange }} />
          </div>
          <h2 className="text-lg font-semibold" style={{ color: colors.darkGray }}>
            Retrait par SKU
          </h2>
        </div>

        <Form {...formSku}>
          <form onSubmit={formSku.handleSubmit(onSubmitSKU)} className="space-y-4">
            <FormField
              control={formSku.control}
              name="sku"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>SKU Client</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Entrez le SKU du client" 
                      {...field}
                      className="border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={formSku.control}
              name="points"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de points à retirer</FormLabel>
                  <FormControl>
                    <Input 
                      type="number"
                      min="1"
                      placeholder="Entrez le nombre de points"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      className="border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* <FormField
              control={formSku.control}
              name="magasin_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Magasin</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      setSelectedStoreId(value);
                    }}
                    defaultValue={selectedStoreId}
                  >
                    <FormControl>
                      <SelectTrigger className="border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]">
                        <SelectValue placeholder="Sélectionnez un magasin" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {storeData.map((store) => (
                        <SelectItem key={store.id} value={store.id.toString()}>
                          {store.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            /> */}

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting}
              style={{ 
                backgroundColor: colors.orange,
                color: 'white',
                opacity: isSubmitting ? 0.5 : 1
              }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Retrait en cours...
                </>
              ) : (
                'Retirer les points'
              )}
            </Button>
          </form>
        </Form>
      </motion.div>
    </div>
  </div>
)}
      
    </div>
  );
}

