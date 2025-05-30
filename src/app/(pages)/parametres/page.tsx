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
      
      <main className="flex-1 ml-0  p-0">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Paramètres</h1>
            <Button onClick={handleSave}>Enregistrer les modifications</Button>
          </div>

          <div className="space-y-6">
            {/* Compte */}
            <SettingsSection title="Compte" icon={<GearIcon className="h-5 w-5" />}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="language">Langue</Label>
                  <Select
                    value={settings.language}
                    onValueChange={(value) => handleChange('language', value)}
                  >
                    <SelectTrigger id="language">
                      <SelectValue placeholder="Sélectionner une langue" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fr">Français</SelectItem>
                      {/* <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Español</SelectItem> */}
                    </SelectContent>
                  </Select>
                </div>
                {/* <div>
                  <Label htmlFor="timezone">Fuseau horaire</Label>
                  <Select
                    value={settings.timezone}
                    onValueChange={(value) => handleChange('timezone', value)}
                  >
                    <SelectTrigger id="timezone">
                      <SelectValue placeholder="Sélectionner un fuseau" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Europe/Paris">Paris (UTC+1)</SelectItem>
                      <SelectItem value="America/New_York">New York (UTC-5)</SelectItem>
                      <SelectItem value="Asia/Tokyo">Tokyo (UTC+9)</SelectItem>
                    </SelectContent>
                  </Select>
                </div> */}
              </div>
            </SettingsSection>

            {/* Notifications */}
            {/* <SettingsSection title="Notifications" icon={<BellIcon className="h-5 w-5" />}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="email-notifications">Notifications par email</Label>
                    <p className="text-sm text-muted-foreground">
                      Recevoir des emails pour les activités importantes
                    </p>
                  </div>
                  <Switch
                    id="email-notifications"
                    checked={settings.notifications.email}
                    onCheckedChange={(checked) => handleChange('notifications.email', checked)}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="sms-notifications">Notifications SMS</Label>
                    <p className="text-sm text-muted-foreground">
                      Recevoir des SMS pour les alertes urgentes
                    </p>
                  </div>
                  <Switch
                    id="sms-notifications"
                    checked={settings.notifications.sms}
                    //onCheckedChange={(checked) => handleChange('notifications.sms', checked)}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="push-notifications">Notifications push</Label>
                    <p className="text-sm text-muted-foreground">
                      Recevoir des notifications sur votre appareil
                    </p>
                  </div>
                  <Switch
                    id="push-notifications"
                    checked={settings.notifications.push}
                    //onCheckedChange={(checked) => handleChange('notifications.push', checked)}
                  />
                </div>
              </div>
            </SettingsSection> */}

            {/* Sécurité */}
            <SettingsSection title="Sécurité" icon={<LockClosedIcon className="h-5 w-5" />}>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={data?.data?.user?.email || "Chargement..."}
                    onChange={(e) => handleChange('email', e.target.value)}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="two-factor">Authentification à deux facteurs</Label>
                    <p className="text-sm text-muted-foreground">
                      Ajoutez une couche de sécurité supplémentaire
                    </p>
                  </div>
                  <Switch
                    id="two-factor"
                    checked={settings.security.twoFactorAuth}
                    onCheckedChange={(checked) => handleChange('security.twoFactorAuth', checked)}
                  />
                </div>
              </div>
            </SettingsSection>

            {/* Apparence */}
            <SettingsSection title="Apparence" icon={<GlobeIcon className="h-5 w-5" />}>
              <div>
                <Label>Thème</Label>
                <div className="flex gap-4 mt-2">
                  <Button
                    variant={settings.appearance === 'light' ? 'default' : 'outline'}
                    onClick={() => handleChange('appearance', 'light')}
                  >
                    Clair
                  </Button>
                  {/* <Button
                    variant={settings.appearance === 'dark' ? 'default' : 'outline'}
                    onClick={() => handleChange('appearance', 'dark')}
                  >
                    Sombre
                  </Button> */}
                  <Button
                    variant={settings.appearance === 'system' ? 'default' : 'outline'}
                    onClick={() => handleChange('appearance', 'system')}
                  >
                    Système
                  </Button>
                </div>
              </div>
            </SettingsSection>
          </div>
        </div>
      </main>
  );
}
