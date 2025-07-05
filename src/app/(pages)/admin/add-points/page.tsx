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
import { Loader2, Scan, ArrowLeft, User, CreditCard, Building2, Barcode } from 'lucide-react';
import axios from 'axios';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import { Store } from '@/types/types.interface';
import { colors } from '@/utils/colors';
import { motion } from 'framer-motion';

// Schema de validation
const addPointsSchema = z.object({
  montant: z.number().min(0.01, "Le montant doit être supérieur à 0"),
 // magasin: z.string().min(1, "Sélectionnez un magasin"),
});
const addPointsSchemaSKU = z.object({
  montant: z.number().min(0.01, "Le montant doit être supérieur à 0"),
  sku: z.string(),
 // magasin: z.string().min(1, "Sélectionnez un magasin"),
});

type AddPointsFormData = z.infer<typeof addPointsSchema>;
type AddPointsFormDataSku = z.infer<typeof addPointsSchemaSKU>;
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
    resolver: zodResolver(addPointsSchema)
    // ,
    // defaultValues: {
    //   montant: 0,
    //   magasin: "",

    // },
  });
const formSku = useForm<AddPointsFormDataSku>({
  resolver: zodResolver(addPointsSchemaSKU)
  // ,
  // defaultValues:{
  //   montant:0,
  //   sku: 'AA0000',
  //   magasin:"",
  // }
})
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
          // console.log("Magasins de l'utilisateur:", storeRes.data);
          // setSelectedStoreId(storeRes.data[0]?.id?.toString() || "");
          // console.log("Magasins récupérés:", storeRes.data.map((store: Store) => store.id));

          if (storeRes.data.length > 0) {
            setStoreData(storeRes.data);
            const userStore = storeRes.data.find((store: Store) => store.admin_id === userData.id);
          
            const firstStoreId = userStore.id.toString();
            setSelectedStoreId(firstStoreId);
            // form.setValue('magasin_id', firstStoreId);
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
//  Add point br qrcode
  const addPointsByQRCode = async (params: {
    qrData: QRCodeResponse['data'];
    montant: number;
    magasin_id: string;
  }) => {
    console.log("Données a envoyer:", params);
    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/points/add-by-qrcode`,  
        {
          qrData: params.qrData,
          montant: params.montant,
          magasin_id: params.magasin_id
        },
        axiosConfig()
      );
      
      // La requête a réussi, on affiche le succès
      toast.success("Points ajoutés avec succès", {
        description: `${response.data.data.points_added} points ont été attribués.`,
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

  // Add point by sku

  // Fonction pour ajouter des points via SKU
const addPointsBySKU = async (params: {
  sku: string;
  montant: number;
  magasin_id: string;
}) => {
  console.log("Données à envoyer:", params);
  setIsSubmitting(true);
  try {
    const response = await axios.post(
      `${API_URL}/api/points/add-by-sku`,
      {
        sku: params.sku,
        montant: params.montant,
        magasin_id: params.magasin_id
      },
      axiosConfig()
    );
    
    // La requête a réussi, on affiche le succès
    toast.success("Points ajoutés avec succès", {
      description: `${response.data.data.points_added} points ont été attribués à ${response.data.data.user.nom} ${response.data.data.user.prenom}. `,
    });
    
    form.reset();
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
        displayMessage = "Utilisateur non trouvé avec ce SKU";
        break;
      case 'INVALID_SKU':
        displayMessage = "SKU invalide";
        break;
    }
    
    setError(displayMessage);
    toast.error(displayMessage);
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
        magasin_id: params.magasin_id,
        raison: params.raison || 'Retrait de points'
      },
      axiosConfig()
    );
    
    // La requête a réussi, on affiche le succès
    toast.success("Points retirés avec succès", {
      description: `${response.data.data.points_removed} points ont été retirés de ${response.data.data.user.nom} ${response.data.data.user.prenom}. `,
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

  const onSubmitSKU = (data: AddPointsFormDataSku ) => {
    // if (!scannedQRData) {
    //   toast.error("Veuillez scanner un QR code avant de soumettre");
    //   return;
    // }

    addPointsBySKU({
      sku:data.sku,
      montant: data.montant,
      magasin_id: selectedStoreId,
    });
  };
const [typeQR, setTypeQR]=useState(true)
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white">

      {/* title */}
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
              Ajouter avec QR Code
            </button>
            <button
              onClick={() => setTypeQR(false)}
              className={`flex-1 sm:flex-none px-6 py-2 rounded-full text-sm font-medium transition-all ${
                !typeQR 
                  ? 'bg-[#F25828] text-white shadow-sm' 
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              Ajouter avec SKU
            </button>
          </div>
        </div>
      </div>


     {typeQR && <> <div className="container mx-auto p-4 sm:p-6 space-y-6">
        {/* En-tête */}
        {/* <motion.div 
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
              <h1 className="text-xl sm:text-3xl font-bold" style={{ color: colors.darkGray }}>
                Ajouter des points
              </h1>
              <p className="text-sm mt-1" style={{ color: colors.gray }}>
                Scannez un QR code client pour ajouter des points
              </p>
            </div>
          </div>
        </motion.div> */}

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
                <CreditCard className="h-5 w-5" style={{ color: colors.orange }} />
              </div>
              <h2 className="text-lg font-semibold" style={{ color: colors.darkGray }}>
                Détails de la transaction
              </h2>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="montant"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel style={{ color: colors.darkGray }}>Montant de la transaction (€)</FormLabel>
                      <FormControl>
                        <Input
                          // type="number"
                          // step="0.01"
                          // placeholder="0.00"
                          {...field}
                          onChange={(e) => {
                            field.onChange(parseFloat(e.target.value) || 0);
                            setMontant(parseFloat(e.target.value) || 0);
                          }}
                          className="border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                        />
                      </FormControl>
                      {/* <p className="text-sm" style={{ color: colors.gray }}>
                        Points à attribuer : {Math.floor(montant)}
                      </p> */}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* <FormField
                  control={form.control}
                  name="magasin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel style={{ color: colors.darkGray }}>Magasin</FormLabel>
                      <Select
                        value={selectedStoreId}
                        onValueChange={(value) => {
                          setSelectedStoreId(value);
                          field.onChange(value);
                        }}
                        defaultValue={storeData[0]?.id?.toString()}
                      >
                        <SelectTrigger className="border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]">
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
                      <FormMessage />
                    </FormItem>
                  )}
                /> */}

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
                      Attribution en cours...
                    </>
                  ) : (
                    'Attribuer les points'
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
      />
      </>}




      {/* =====================================================SKU================================= */}

      {!typeQR && (
        <div className="container mx-auto p-4 sm:p-6 space-y-6 max-w-full">
          {/* En-tête */}
          {/* <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                onClick={() => window.history.back()}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <ArrowLeft className="h-5 w-5" style={{ color: colors.darkGray }} />
              </Button>
              <div className="text-center sm:text-left">
                <h1 className="text-xl sm:text-3xl font-bold" style={{ color: colors.darkGray }}>
                  Ajouter des points avec SKU
                </h1>
                <p className="text-sm mt-1" style={{ color: colors.gray }}>
                  Entrez le SKU du client pour ajouter des points
                </p>
              </div>
            </div>
          </motion.div> */}

          {/* Contenu principal */}
          <div className="flex justify-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 w-full max-w-xl"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.orange}20` }}>
                  <Barcode className="h-5 w-5" style={{ color: colors.orange }} />
                </div>
                <h2 className="text-lg font-semibold" style={{ color: colors.darkGray }}>
                  Entrer le SKU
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
                    name="montant"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel style={{ color: colors.darkGray }}>Montant de la transaction (€)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            onChange={(e) => {
                              field.onChange(parseFloat(e.target.value) || 0);
                              setMontant(parseFloat(e.target.value) || 0);
                            }}
                            className="border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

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
                        Attribution en cours...
                      </>
                    ) : (
                      'Attribuer les points'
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

