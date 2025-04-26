'use client';

//import { useState} from 'react'; 
//import { useState, useRef } from 'react';
//import Image from 'next/image';
// import { CameraIcon, EditIcon } from './component/icons';

//import { EditIcon } from './component/icons';
//import { SocialAccounts as ImportedSocialAccounts } from './component/social-accounts'; // Ensure this component accepts the editMode prop
//import { ClientSidebar } from '@/components/client/sidebar'; 
// import { Button } from '@/components/ui/button'; 
// import { Input } from '@/components/ui/input';
// import { Textarea } from '@/components/ui/textarea';
// import { toast } from 'sonner';
import useAutoLogin from "@/hooks/useAutoLogin";


export default function ClientProfilePage() {
  useAutoLogin({ path: "/profile" });
  // //const [data] = useState({
  //   name: 'John Doe',
  //   email: 'john.doe@example.com',
  //   phone: '+1 234 567 890',
  //   profilePhoto: '/images/user/default-profile.png',
  //   coverPhoto: '/images/user/default-cover.png',
  //   bio: 'Développeur web passionné par les nouvelles technologies.',
  //   location: 'Paris, France'
  // });

  //const [editMode, setEditMode] = useState(false);
  // const profileInputRef = useRef<HTMLInputElement>(null);
  // const coverInputRef = useRef<HTMLInputElement>(null);

  // const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  //   const { name, type, files, value } = e.target as HTMLInputElement;

  //   if (type === 'file' && files) {
  //     const file = files[0];
  //     if (file) {
  //       if (file.size > 2 * 1024 * 1024) {
  //         toast.error('La taille de l\'image ne doit pas dépasser 2MB');
  //         return;
  //       }
  //       return setData(prev => ({
  //         ...prev,
  //         [name]: URL.createObjectURL(file),
  //       }));
  //     }
  //   }
    
  //   setData(prev => ({
  //     ...prev,
  //     [name]: value,
  //   }));
  // };

  // const handleSave = () => {
  //   // Ici vous ajouteriez la logique pour sauvegarder les données
  //   toast.success('Profil mis à jour avec succès');
  //   setEditMode(false);
  // };

  return (
      
      <main className="flex-1 ml-0  p-0">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Mon Profil</h1>
            {/* {editMode ? (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setEditMode(false)}>
                  Annuler
                </Button>
                <Button onClick={handleSave}>
                  Enregistrer
                </Button>
              </div>
            ) : (
              <Button onClick={() => setEditMode(true)} className="gap-2">
                <EditIcon className="h-4 w-4" />
                Modifier le profil
              </Button>
            )} */}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Cover Photo */}
            <div className="relative h-48 bg-gradient-to-r from-blue-50 to-purple-50">
              {/* <Image
                src={data.coverPhoto}
                alt="Photo de couverture"
                fill
                className="object-cover"
                quality={80}
              /> */}
              <div className="absolute inset-0 bg-black/20" />
              {/* <Button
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
                  title="Sélectionnez une photo de couverture"
                />
              </Button> */}
            </div>

            {/* Profile Section */}
            {/* <div className="px-6 pb-8">
              <div className="flex flex-col items-center -mt-16 relative">
                <div className="relative group">
                  <Image
                    src={data.profilePhoto}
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
                      title="Sélectionnez une photo de profil"
                    />
                  </Button>
                </div>

                {editMode ? (
                  <div className="w-full mt-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                        <Input
                          name="name"
                          value={data.name}
                          onChange={handleChange}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <Input
                          name="email"
                          value={data.email}
                          onChange={handleChange}
                          type="email"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                        <Input
                          name="phone"
                          value={data.phone}
                          onChange={handleChange}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Localisation</label>
                        <Input
                          name="location"
                          value={data.location}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                      <Textarea
                        name="bio"
                        value={data.bio}
                        onChange={handleChange}
                        rows={3}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="text-center mt-4">
                    <h2 className="text-xl font-bold text-gray-900">{data.name}</h2>
                    <p className="text-gray-600 mt-1">{data.bio}</p>
                    <div className="flex flex-wrap justify-center gap-4 mt-3 text-sm text-gray-500">
                      <span className="flex items-center">
                        {data.email}
                      </span>
                      <span className="flex items-center">
                        {data.phone}
                      </span>
                      <span className="flex items-center">
                        {data.location}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div> */}

            {/* Social Accounts */}
            {/* <div className="border-t border-gray-200 px-6 py-4">
              <h3 className="font-medium text-gray-900 mb-3">Réseaux sociaux</h3>
              <ImportedSocialAccounts  />
            </div> */}
          </div>
        </div>
      </main>
  );
}