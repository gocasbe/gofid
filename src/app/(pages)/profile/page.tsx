'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { CameraIcon, EditIcon } from './component/icons';
import { SocialAccounts as ImportedSocialAccounts } from './component/social-accounts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
// import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useUpdateUserInfo } from '@/services/user.api';
import { User } from '@/types/types.interface';
import axios from 'axios';

export default function ClientProfilePage() {




  const [editMode, setEditMode] = useState(false);
  const [data, setData] = useState<User | null>({} as User | null);
  const profileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Récupérer le token JWT depuis le localStorage ou un cookie
        const token = localStorage.getItem("authToken"); // Ou utilisez un cookie si nécessaire

        if (!token) {
          throw new Error("Token non disponible");
        }

        // Effectuer la requête GET vers /api/auth/me
        const response = await axios.get(
          `${process.env.BACKEND_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`, // Ajouter le token dans les en-têtes
            },
          }
        );

        // Mettre à jour l'état avec les données utilisateur
        setData(response.data?.user);
        localStorage.setItem("userId", response.data?.id);
        console.log("Informations utilisateur :", response.data?.user);
      } catch (err) {
        console.error(
          "Erreur lors de la récupération des informations utilisateur:",
          err
        );
        if (typeof err === "object" && err !== null && "response" in err) {
          const errorWithResponse = err as {
            response?: { data?: { message?: string } };
          };
          setError(
            errorWithResponse.response?.data?.message || "Erreur inconnue"
          );
        } else {
          setError("Erreur inconnue");
        }
      }
    };

    fetchUser();
  }, []);


  // ================================= Queries ==========================================================
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { mutate: updateUserInfo, isPending, isSuccess } = useUpdateUserInfo();

  const handleSave = () => {
    updateUserInfo(                     
    
      { id: data?.id?.toString() || '', userData: { nom: data?.nom, prenom: data?.prenom, email: data?.email, telephone: data?.telephone, photo_profil: data?.photo_profil } },
      {
        onSuccess: () => {
          console.log('Données mises à jour avec succès !');
          toast.success('Profil mis à jour avec succès');
          setEditMode(false);
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
          console.error('Erreur lors de la mise à jour :', error);
        }
      }
    );
  };
  //=================================================================================================



  // useEffect(() => {
  //   if (user) {
  //     setData({
  //       nom: user.nom,
  //       prenom: user.prenom,
  //       email: user.email,
  //       telephone: user.telephone,
  //       type_utilisateur: user.type_utilisateur,
  //       actif: user.actif,
  //       createdAt: user.createdAt,
  //       updatedAt: user.updatedAt,
  //       profilePhoto: user.photo_profil || '/default-profile.png'
  //     });
  //   }
  // }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, type, value } = e.target as HTMLInputElement | HTMLTextAreaElement;

    if (type === 'file') {
      const input = e.target as HTMLInputElement;
      const files = input.files;
      if (files) {
        const file = files[0];
        if (file) {
          if (file.size > 2 * 1024 * 1024) {
            toast.error('La taille de l\'image ne doit pas dépasser 2MB');
            return;
          }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setData((prev: any) => ({
            ...prev,
            [name]: URL.createObjectURL(file),
          }));
        }
      }
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setData((prev: any) => ({
        ...prev,
        [name]: value,
      }));
    }
  };



  // if (loading) return <p>Chargement...</p>;

  return (
    <main className="flex-1 ml-0 p-0">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Mon Profil</h1>
          {editMode ? (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setEditMode(false)}>Annuler</Button>
              <Button onClick={handleSave}>Enregistrer</Button>
            </div>
          ) : (
            <Button onClick={() => setEditMode(true)} className="gap-2">
              <EditIcon className="h-4 w-4" />
              Modifier le profil
            </Button>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Couverture */}
          <div className="relative h-48 bg-gradient-to-r from-blue-50 to-purple-50">
            {data?.photo_profil && (
              <Image
                src={data?.photo_profil}
                alt="Photo de couverture"
                fill
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 bg-black/20" />
            <Button
              variant="secondary"
              size="sm"
              className="absolute bottom-4 right-4 gap-2"
              onClick={() => coverInputRef.current?.click()}
            >
              <CameraIcon className="h-4 w-4" />
              Modifier
              <input
                type="file"
                name="coverPhoto"
                ref={coverInputRef}
                className="hidden"
                onChange={handleChange}
                accept="image/*"
              />
            </Button>
          </div>

          {/* Profil */}
          <div className="px-6 pb-8">
            <div className="flex flex-col items-center -mt-16 relative">
              <div className="relative group">
                <Image
                  src={data?.photo_profil || '/default-profile.png'}
                  width={128}
                  height={128}
                  className="rounded-full border-4 border-white shadow-lg"
                  alt="Photo de profil"
                />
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
              </div>

              {editMode ? (
                <div className="w-full mt-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">Prénom</label>
                      <Input name="prenom" value={data?.prenom} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">Nom</label>
                      <Input name="nom" value={data?.nom} onChange={handleChange} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">Email</label>
                      <Input name="email" type="email" value={data?.email} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">Téléphone</label>
                      <Input name="telephone" value={data?.telephone} onChange={handleChange} />
                    </div>
                  </div>
                  {/* <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Localisation</label>
                    <Input name="location" value={data?.location} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Bio</label>
                    <Textarea name="bio" value={data?.bio} onChange={handleChange} rows={3} />
                  </div> */}
                </div>
              ) : (
                <div className="text-center mt-4">
                  <h2 className="text-xl font-bold text-gray-900">{`${data?.prenom} ${data?.nom}`}</h2>
                  {/* 
                   */}
                  <div className="flex flex-wrap justify-center gap-4 mt-3 text-sm text-gray-500">
                    <span>{data?.email}</span>
                    <span>{data?.telephone}</span>
                    {/* <span>{data?.}</span> */}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Réseaux sociaux */}
          <div className="border-t border-gray-200 px-6 py-4">
            <h3 className="font-medium text-gray-900 mb-3">Réseaux sociaux</h3>
            <ImportedSocialAccounts />
          </div>
        </div>
      </div>
    </main>
  );
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function setError(_arg0: string) {
  throw new Error('Function not implemented.');
}

