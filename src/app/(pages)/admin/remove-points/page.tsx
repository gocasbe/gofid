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
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(true);
  const [scannedQRData, setScannedQRData] = useState<QRCodeResponse['data'] | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cameraPermission, setCameraPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [storeData, setStoreData] = useState<Store[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [userPoints, setUserPoints] = useState<number>(0);

  const form = useForm<RemovePointsFormData>({
    resolver: zodResolver(removePointsSchema),
    defaultValues: {
      points: 0,
     // raison: "",
      magasin_id: "",
    },
  });

  useEffect(() => {
    const fetchUserAndStores = async () => {
      try {
        const userResponse = await axios.get(`${API_URL}/api/auth/me`, axiosConfig());
        const userData = userResponse.data.user;
        localStorage.setItem("userId", userData.id);

        const storeRes = await axios.get(`${API_URL}/api/stores/user/${userData.id}`, axiosConfig());
        setStoreData(storeRes.data);
        if (storeRes.data.length > 0) {
          const firstStoreId = storeRes.data[0].id.toString();
          setSelectedStoreId(firstStoreId);
          form.setValue('magasin_id', firstStoreId);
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

  const handleOpenScanner = () => {
    if (cameraPermission === 'denied') {
      toast.error("Veuillez autoriser l'accès à la caméra dans les paramètres de votre navigateur");
      return;
    }
    setIsQRScannerOpen(true);
  };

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
                      <Select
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
      />
    </div>
  );
}

