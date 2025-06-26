'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { CameraIcon, EditIcon } from './component/icons';
// import { SocialAccounts as ImportedSocialAccounts } from './component/social-accounts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import QRDisplay from "@/components/QRDisplay";
import { toast } from 'sonner';
import { useUpdateUserInfo, useUpdatePassword } from '@/services/user.api';
import { User } from '@/types/types.interface';
import axios from 'axios';
import Loader from '@/components/loader/loader';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import { mainColor } from '@/utils/colors';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Camera } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { colors } from '@/utils/colors';
interface QRCodeResponse {
  data: {
    userId: number;
    hash: string;
    nom: string;
    email?: string;
    timestamp: string;
  }
}



export default function ClientProfilePage() {
  const [editMode, setEditMode] = useState(false);
  const [data, setData] = useState<User | null>(null);
  const [profilePreview, setProfilePreview] = useState<string>('');
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [qrCodeData, setQRCodeData] = useState<QRCodeResponse | null>(null);
  const [qrError, setError] = useState<string | null>(null);
  

  
  const profileInputRef = useRef<HTMLInputElement>(null);
  // Récupération des données utilisateur et du QR code à l'ouverture de la page
  useEffect(() => {
    const fetchUserAndQRCode = async () => {
      try {
        // Récupération des données utilisateur
        const userResponse = await axios.get(`${API_URL}/api/auth/me`, axiosConfig());
        console.log("userResponse", userResponse);
        const userData = userResponse.data?.user;
        setData(userData);
        setProfilePreview(userData?.photo_profil || '');
        localStorage.setItem('userId', userData?.id);

        // Récupération du QR code avec l'ID utilisateur
        if (userData?.id) {
          const qrResponse = await axios.get(`${API_URL}/api/points/qrcode/${userData.id}`, axiosConfig());

          if (qrResponse.data?.data) {
            const qrData = {
              data: {
                userId: qrResponse.data.data.userId,
                hash: qrResponse.data.data.hash,
                nom: qrResponse.data.data.nom,
                email: qrResponse.data.data.email || '', // Assurez-vous que l'email est toujours une chaîne
                timestamp: qrResponse.data.data.timestamp
              }
            };
            setQRCodeData(qrData);
            console.log("qrData.hash", qrData);
          }
        }
      } catch (err) {
        console.error('Erreur lors de la récupération des données:', err);
        setError('Impossible de récupérer les données');
        toast.error('Erreur lors du chargement des données');
      } finally {
        setIsLoading(false);
      }
    };

    // Initial fetch
    fetchUserAndQRCode();

    // Set up interval to fetch new QR code every 5 minutes
    const interval = setInterval(() => {
      if (data?.id) {
        axios.get(`${API_URL}/api/points/qrcode/${data.id}`, axiosConfig())
          .then(qrResponse => {
            if (qrResponse.data?.data) {
              const qrData = {
                data: {
                  userId: qrResponse.data.data.userId,
                  hash: qrResponse.data.data.hash,
                  nom: qrResponse.data.data.nom,
                  email: qrResponse.data.data.email,
                  timestamp: qrResponse.data.data.timestamp
                }
              };
              setQRCodeData(qrData);
            }
          })
          .catch(err => {
            console.error('Erreur lors du rafraîchissement du QR code:', err);
          });
      }
    }, 5 * 60 * 1000); // 5 minutes in milliseconds

    // Cleanup interval on component unmount
    return () => clearInterval(interval);
  }, [data?.id]);

  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { mutate: updateUserInfo, isPending, isSuccess } = useUpdateUserInfo();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const {mutate:updatePassword, isPending:isPendingPassword, isSuccess:isSuccessPassword} = useUpdatePassword();
  

  // Sauvegarde du profil avec upload si l'image est changée
  const handleSave = async () => {
    let uploadedUrl = data?.photo_profil;

    if (profileFile) {
      const formData = new FormData();
      formData.append('file', profileFile);

      try {
        const uploadRes = await axios.post(`${API_URL}/api/upload/post`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        uploadedUrl = uploadRes.data.url; // URL publique Drive
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (uploadErr) {
        toast.error("Erreur lors du téléversement de l'image");
        return;
      }
    }
    updateUserInfo(
      {
        id: typeof data?.id === 'string' ? parseInt(data.id, 10) : data?.id || 0,
        userData: {
          nom: data?.nom,
          prenom: data?.prenom,
          telephone: data?.telephone,
          photo_profil: uploadedUrl,
        },
      },
      {
        onSuccess: () => {
          toast.success('Profil mis à jour avec succès');
          setEditMode(false);
          setProfileFile(null);
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
          console.error('Erreur lors de la mise à jour :', error);
          toast.error("Erreur lors de la mise à jour du profil.");
        },
      }
    );
  };

  // Gestion du changement d'image ou de texte
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, type, files } = e.target;

    if (type === 'file' && files?.[0]) {
      const file = files[0];
      if (file.size > 2 * 1024 * 1024) {
        toast.error("L'image dépasse 2 Mo");
        return;
      }

      setProfileFile(file);
      setProfilePreview(URL.createObjectURL(file));
    } else {
      const value = e.target.value;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setData((prev: any) => ({
        ...prev,
        [name]: value,
      }));
    }
  };
  
  if (isLoading) {
    return (
      <Loader message="Chargement du profil..." />
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-b from-[${colors.orange}/5] via-white to-white`}>
      <div className="container mx-auto p-4 sm:p-6 space-y-6">
        {/* En-tête avec animation */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div>
            <h1 className={`text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[${colors.orange}] to-[${colors.orangeDark}]  bg-clip-text text-transparent`}>
              Mon Profil
            </h1>
            <p className="text-sm mt-1" style={{ color: colors.darkGray }}>
              Gérez vos informations personnelles
            </p>
          </div>
          {editMode ? (
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setEditMode(false)}
                className={`hover:bg-[${colors.orange}]/10`}
              >
                Annuler
              </Button>
              <Button 
                onClick={handleSave} 
                disabled={isPending}
                className={`bg-[${colors.orange}] hover:bg-[${colors.orangeDark}] text-white`}
              >
                {isPending ? 'Sauvegarde...' : 'Enregistrer'}
              </Button>
            </div>
          ) : (
            <Button 
              onClick={() => setEditMode(true)}
              className={`bg-[${colors.orange}] hover:bg-[${colors.orangeDark}] text-white gap-2`}
            >
              <EditIcon className="h-4 w-4" />
              Modifier le profil
            </Button>
          )}
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center p-8">
            <Loader size="sm" message="Chargement du profil..." />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Photo de profil */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-1 space-y-6"
            >
              

              {/* QR Code */}
              {data?.type_utilisateur === "CLIENT" && (
                <Card className="border-gray-100 overflow-hidden">
                  <div className={`h-1 bg-gradient-to-r from-[${colors.orange}] to-[${colors.orangeDark}] rounded-t-xl`} />
                  {/* <CardHeader >
                    <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Mon QR Code</CardTitle>
                   
                  </CardHeader> */}
                  <CardContent className="w-full h-full flex justify-center items-center"> <QRDisplay userId={JSON.stringify(qrCodeData)} /></CardContent>
                 <CardFooter > <div className=" flex flex-col justify-center items-center text-sm"> 
                  <p className=" flex flex-col justify-center items-center text-sm" style={{ color: colors.gray }}>
                      Présentez ce QR code lors de vos achats pour cumuler des points
                    </p>
                    <div className="mt-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium" style={{ color: colors.darkGray }}>SKU:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                            {data?.sku || 'Non disponible'}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const skuElement = document.getElementById('user-sku');
                              if (skuElement) {
                                skuElement.style.display = skuElement.style.display === 'none' ? 'inline' : 'none';
                              }
                            }}
                            className="text-xs"
                          >
                            {/* <span id="user-sku" style={{ display: 'inline' }}>Masquer</span> */}
                          </Button>
                        </div>
                      </div>
                    </div>
                    </div>
                    </CardFooter>
                  {/* <CardContent>
                    <div className="flex flex-col items-center space-y-4">
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <QRDisplay userId={JSON.stringify(qrCodeData)} />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium" style={{ color: colors.darkGray }}>
                          {data.prenom} {data.nom}
                        </p>
                        <p className="text-xs" style={{ color: colors.gray }}>
                          Code mis à jour toutes les 5 minutes
                        </p>
                      </div>
                    </div>
                  </CardContent> */}
                </Card>
              )}

              {/* Photo de profil */}
              <Card className="border-gray-100 overflow-hidden">
                <div className={`h-1 bg-gradient-to-r from-[${colors.orange}] to-[${colors.orangeDark}] rounded-t-xl`} />
                <CardHeader>
                  <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Photo de profil</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center space-y-4">
                  <div className="relative">
                    <Avatar className={`w-32 h-32 border-4 border-[${colors.orange}/20]`}>
                      <AvatarImage src={data?.photo_profil || ""} />
                      <AvatarFallback>
                        {data?.nom?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    {editMode && (
                      <label
                        htmlFor="photo"
                        className={`absolute bottom-0 right-0 p-2 bg-[${colors.orange}] text-white rounded-full cursor-pointer hover:bg-[${colors.orangeDark}]/90 transition-colors`}
                      >
                        <Camera size={20} />
                        <input
                          type="file"
                          id="photo"
                          accept="image/*"
                          onChange={handleChange}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  <p className="text-sm text-center" style={{ color: colors.gray }}>
                    JPG, GIF ou PNG. Taille max. 2MB
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Informations personnelles */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-2"
            >
              <Card className="border-gray-100 overflow-hidden">
                <div className={`h-1 bg-gradient-to-r from-[${colors.orange}] to-[${colors.orangeDark}]  rounded-t-xl`} />
                <CardHeader>
                  <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Informations personnelles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="nom" style={{ color: colors.darkGray }}>Nom</Label>
                      <Input
                        id="nom"
                        name="nom"
                        value={data?.nom || ""}
                        onChange={handleChange}
                        disabled={!editMode}
                        className={`bg-gray-50 border-gray-200 focus:border-[${colors.orange}] focus:ring-[${colors.orange}]`}
                      />
                    </div>
                    <div>
                      <Label htmlFor="prenom" style={{ color: colors.darkGray }}>Prénom</Label>
                      <Input
                        id="prenom"
                        name="prenom"
                        value={data?.prenom || ""}
                        onChange={handleChange}
                        disabled={!editMode}
                        className={`bg-gray-50 border-gray-200 focus:border-[${colors.orange}] focus:ring-[${colors.orange}]`}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email" style={{ color: colors.darkGray }}>Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={data?.email || ""}
                      disabled
                      className="bg-gray-50 border-gray-200"
                    />
                  </div>

                  <div>
                    <Label htmlFor="telephone" style={{ color: colors.darkGray }}>Téléphone</Label>
                    <Input
                      id="telephone"
                      name="telephone"
                      type="tel"
                      value={data?.telephone || ""}
                      onChange={handleChange}
                      disabled={!editMode}
                      className={`bg-gray-50 border-gray-200 focus:border-[${colors.orange}] focus:ring-[${colors.orange}]`}
                    />
                  </div>

                  <div>
                    <Label htmlFor="adresse" style={{ color: colors.darkGray }}>Adresse</Label>
                    <Textarea
                      id="adresse"
                      name="address"
                      value={data?.address || ""}
                      onChange={handleChange as any}
                      disabled={!editMode}
                      className={`bg-gray-50 border-gray-200 focus:border-[${colors.orange}] focus:ring-[${colors.orange}]`}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}
      </div>
      {/* Section de modification du mot de passe */}
      <div className="container mx-auto p-4 sm:p-6 space-y-6">
        <Card className="border-gray-100 overflow-hidden max-w-lg mx-auto">
          <div className={`h-1 bg-gradient-to-r from-[${colors.orange}] to-[${colors.orangeDark}] rounded-t-xl`} />
          <CardHeader>
            <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Changer le mot de passe</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <PasswordChangeForm userId={data?.id} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Gestion des erreurs de chargement utilisateur
function setError(_arg0: string) {
  console.error(_arg0);
}

function PasswordChangeForm({ userId }: { userId?: number }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { mutate: updatePassword, isPending: isPendingPassword } = useUpdatePassword();

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.error("Veuillez remplir tous les champs.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }
    if (!userId) {
      toast.error("Utilisateur non trouvé.");
      return;
    }
    updatePassword(
      {
        id: userId,
        ancien_mot_de_passe: oldPassword,
        nouveau_mot_de_passe: newPassword,
      },
      {
        onSuccess: () => {
          toast.success("Mot de passe mis à jour avec succès");
          setOldPassword("");
          setNewPassword("");
          setConfirmPassword("");
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Erreur lors de la mise à jour du mot de passe.");
        },
      }
    );
  };

  return (
    <form onSubmit={handlePasswordChange} className="space-y-4">
      <div>
        <Label className='mb-1' htmlFor="oldPassword">Ancien mot de passe</Label>
        <Input
          id="oldPassword"
          type="password"
          value={oldPassword}
          onChange={e => setOldPassword(e.target.value)}
          autoComplete="current-password"
        />
      </div>
      <div>
        <Label className='mb-1' htmlFor="newPassword">Nouveau mot de passe</Label>
        <Input
          id="newPassword"
          type="password"
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          autoComplete="new-password"
        />
      </div>
      <div>
        <Label className='mb-1' htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
        <Input
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
        />
      </div>
      <Button type="submit" className={`bg-[${colors.orange}] hover:bg-[${colors.orangeDark}] text-white`} disabled={isPendingPassword}>
        {isPendingPassword ? "Mise à jour..." : "Mettre à jour le mot de passe"}
      </Button>
    </form>
  );
}
