'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { CameraIcon, EditIcon } from './component/icons';
// import { SocialAccounts as ImportedSocialAccounts } from './component/social-accounts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import QRDisplay from "@/components/QRDisplay";
import { toast } from 'sonner';
import { useUpdateUserInfo } from '@/services/user.api';
import { User } from '@/types/types.interface';
import axios from 'axios';
import Loader from '@/components/loader/loader';
import { API_URL, axiosConfig } from '@/lib/axios-config';
import { mainColor } from '@/utils/colors';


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

  // Sauvegarde du profil avec upload si l'image est changée
  const handleSave = async () => {
    let uploadedUrl = data?.photo_profil;

    if (profileFile) {
      const formData = new FormData();
      formData.append('file', profileFile);

      try {
        const uploadRes = await axios.post(`${process.env.BACKEND_URL}/api/upload/post`, formData, {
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
    <main className="flex-1 ml-0 p-0">
      <div className="max-w-4xl mx-auto">
        {/* En-tête avec titre et bouton modifier */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Mon Profil</h1>
          {editMode ? (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEditMode(false)}>Annuler</Button>
              <Button onClick={handleSave} disabled={isPending}>
                {isPending ? 'Sauvegarde...' : 'Enregistrer'}
              </Button>
            </div>
          ) : (
            <Button onClick={() => setEditMode(true)} className="gap-2">
              <EditIcon className="h-4 w-4" />
              Modifier le profil
            </Button>
          )}
        </div>

        {/* Carte principale */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

          {/* Couverture avec dégradé */}
          <div className={`h-40 w-full bg-[${mainColor}] relative`}>
            {/* Photo de profil centrée */}
            <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
              <div className="relative group w-32 h-32 rounded-full">
              <Image
                src={profilePreview || '/images/default-profile.png'}
                width={128}
                height={128}
                className="rounded-full border-4 border-white shadow-lg object-cover w-32 h-32"
                alt="Photo de profil"
              />
              {editMode && (
                <Button
                variant="secondary"
                size="icon"
                className="absolute bottom-0 right-0 rounded-full w-10 h-10"
                onClick={() => profileInputRef.current?.click()}
                >
                <CameraIcon className="h-5 w-5" />
                <input
                  type="file"
                  name="profilePhoto"
                  ref={profileInputRef}
                  className="hidden"
                  onChange={handleChange}
                  accept="image/*"
                />
                </Button>
              )}
              </div>
            </div>
          </div>

          {/* Infos utilisateur */}
          <div className="px-6 pt-20 pb-8">
            {editMode && (
              <div className="w-full mt-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Prénom</label>
                    <Input name="prenom" value={data?.prenom || ''} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Nom</label>
                    <Input name="nom" value={data?.nom || ''} onChange={handleChange} />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Email</label>
                    <Input disabled name="email" type="email" value={data?.email || ''} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Téléphone</label>
                    <Input name="telephone" value={data?.telephone || ''} onChange={handleChange} />
                  </div>
                </div>
              </div>
            )}
            {!editMode && data && (
              <div className="text-center mt-4">
                <h2 className="text-xl font-bold text-gray-900">{`${data.prenom} ${data.nom}`}</h2>
                <div className="flex flex-wrap justify-center gap-4 mt-3 text-sm text-gray-500">
                  <span>{data.email}</span>
                  {data.telephone && <span>{data.telephone}</span>}
                </div>
                <div className="flex justify-center w-full mt-4">
                {data.type_utilisateur === "CLIENT" && <QRDisplay userId={JSON.stringify(qrCodeData)} />}
                </div>
              </div>
            )}
            {editMode && data && (
              <div className="text-center mt-4">
                <h2 className="text-xl font-bold text-gray-900">{`${data.prenom} ${data.nom}`}</h2>
                <div className="flex flex-wrap justify-center gap-4 mt-3 text-sm text-gray-500">
                  <span>{data.email}</span>
                  {data.telephone && <span>{data.telephone}</span>}
                </div>
                <div className="flex justify-center w-full mt-4">
                  {data.type_utilisateur === "CLIENT" && <QRDisplay userId={JSON.stringify(qrCodeData)} />}
                </div>
              </div>
            )}
          </div>

          {/* Réseaux sociaux */}
          {/* <div className="border-t border-gray-200 px-6 py-4">
            <h3 className="font-medium text-gray-900 mb-3">Réseaux sociaux</h3>
            <ImportedSocialAccounts />
          </div> */}
        </div>
      </div>
    </main>
  );
}

// Gestion des erreurs de chargement utilisateur
function setError(_arg0: string) {
  console.error(_arg0);
}
