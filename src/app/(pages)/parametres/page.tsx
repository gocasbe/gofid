/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { useEffect, useState } from 'react';
//import { ClientSidebar } from '@/components/client/sidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch'; // Ensure this file exists at 'src/components/ui/switch.tsx' or update the path accordingly.
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GearIcon, BellIcon, LockClosedIcon, GlobeIcon } from '@radix-ui/react-icons';
import useAutoLogin from "@/hooks/usecheckLogin";
import { useAuth, useLogout } from "@/services/auth.apis";
//import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { colors } from '@/utils/colors';

//
export default function SettingsPage() {
  useAutoLogin({ path: "/parametres" });

// recuperation des users infos=================================
  const { mutate, data, isPending, isError } = useAuth();
 useEffect(() => {
    mutate(); // déclenche la requête quand le composant est monté
  }, []);
  // const { toast } = useToast();


  type Settings = {
    language: string;
    timezone: string;
    email: string;
    notifications: {
      email: boolean;
      sms: boolean;
      push: boolean;
    };
    security: {
      twoFactorAuth: boolean;
      passwordChangeRequired: boolean;
    };
    appearance: 'light' | 'dark' | 'system';
  };

  const [settings, setSettings] = useState<Settings>({
    language: 'fr',
    timezone: 'Europe/Paris',
    email: data?.data?.user?.email || "Chargement...",
    notifications: {
        email: true,
        sms: false,
        push: false
    },
    security: {
      twoFactorAuth: false,
      passwordChangeRequired: false,
    },
    appearance: 'system',
  });

  const handleChange = (field: string, value: string | boolean) => {
    setSettings(prev => {
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        return {
          ...prev,
          [parent]: {
            ...(prev[parent as keyof Settings] as Record<string, unknown>),
            [child]: value,
          },
        };
      }
      return {
        ...prev,
        [field]: value,
      };
    });
  };

  const handleSave = () => {
    // Ici vous ajouteriez la logique API pour sauvegarder
    // toast({
    //   variant: 'default',
    //   title: 'Déconnexion',
    //   description: 'Déconnexion réussie.',
    //   className: "bg-green-500 text-white",
    // });
  };

  const SettingsSection = ({ 
    title, 
    icon, 
    children 
  }: {
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center space-y-0 space-x-4">
        <div className="p-2 rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {children}
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white">
      <div className="container mx-auto p-4 sm:p-6 space-y-6">
        {/* En-tête avec animation */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#2093d1] to-[#F25828] bg-clip-text text-transparent">
              Paramètres
            </h1>
            <p className="text-sm mt-1" style={{ color: colors.darkGray }}>
              Personnalisez votre expérience
            </p>
          </div>
          <Button 
            onClick={handleSave}
            className="bg-[#F25828] hover:bg-[#F25828]/90 text-white"
          >
            Enregistrer les modifications
          </Button>
        </motion.div>

        <div className="space-y-6">
          {/* Compte */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card className="border-gray-100 overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-[#2093d1] to-[#F25828] rounded-t-xl" />
              <CardHeader className="flex flex-row items-center space-y-0 space-x-4">
                <div className="p-2 rounded-lg bg-[#F25828]/10">
                  <GearIcon className="h-5 w-5 text-[#F25828]" />
                </div>
                <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Compte</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="language" style={{ color: colors.darkGray }}>Langue</Label>
                    <Select
                      value={settings.language}
                      onValueChange={(value) => handleChange('language', value)}
                    >
                      <SelectTrigger id="language" className="bg-gray-50 border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]">
                        <SelectValue placeholder="Sélectionner une langue" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fr">Français</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Sécurité */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="border-gray-100 overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-[#2093d1] to-[#F25828] rounded-t-xl" />
              <CardHeader className="flex flex-row items-center space-y-0 space-x-4">
                <div className="p-2 rounded-lg bg-[#F25828]/10">
                  <LockClosedIcon className="h-5 w-5 text-[#F25828]" />
                </div>
                <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Sécurité</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="email" style={{ color: colors.darkGray }}>Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={data?.data?.user?.email || "Chargement..."}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className="bg-gray-50 border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                  />
                </div>
                <Separator className="my-4" />
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="two-factor" style={{ color: colors.darkGray }}>Authentification à deux facteurs</Label>
                    <p className="text-sm" style={{ color: colors.gray }}>
                      Ajoutez une couche de sécurité supplémentaire
                    </p>
                  </div>
                  <Switch
                    id="two-factor"
                    checked={settings.security.twoFactorAuth}
                    onCheckedChange={(checked) => handleChange('security.twoFactorAuth', checked)}
                    className="data-[state=checked]:bg-[#F25828]"
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Apparence */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card className="border-gray-100 overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-[#2093d1] to-[#F25828] rounded-t-xl" />
              <CardHeader className="flex flex-row items-center space-y-0 space-x-4">
                <div className="p-2 rounded-lg bg-[#F25828]/10">
                  <GlobeIcon className="h-5 w-5 text-[#F25828]" />
                </div>
                <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Apparence</CardTitle>
              </CardHeader>
              <CardContent>
                <Label style={{ color: colors.darkGray }}>Thème</Label>
                <div className="flex gap-4 mt-2">
                  <Button
                    variant={settings.appearance === 'light' ? 'default' : 'outline'}
                    onClick={() => handleChange('appearance', 'light')}
                    className={settings.appearance === 'light' ? 'bg-[#F25828] hover:bg-[#F25828]/90' : 'hover:bg-[#F25828]/10'}
                  >
                    Clair
                  </Button>
                  <Button
                    variant={settings.appearance === 'system' ? 'default' : 'outline'}
                    onClick={() => handleChange('appearance', 'system')}
                    className={settings.appearance === 'system' ? 'bg-[#F25828] hover:bg-[#F25828]/90' : 'hover:bg-[#F25828]/10'}
                  >
                    Système
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
