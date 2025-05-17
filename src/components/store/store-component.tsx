"use client"

import * as React from "react"
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Store, StoreCreateDTO } from '@/types/types.interface'
import { ChangeEvent } from 'react'
import { Switch } from "@/components/ui/switch"

interface BaseStoreFormProps {
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

interface CreateStoreFormProps extends BaseStoreFormProps {
  formData: StoreCreateDTO;
  setFormData: React.Dispatch<React.SetStateAction<StoreCreateDTO>>;
  mode: 'create';
}

interface EditStoreFormProps extends BaseStoreFormProps {
  formData: Partial<Store>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<Store>>>;
  mode: 'edit';
}

type StoreFormProps = CreateStoreFormProps | EditStoreFormProps;

export function StoreForm({ formData, handleChange, setFormData, mode }: StoreFormProps) {
  const handleSwitchChange = (checked: boolean) => {
    if (mode === 'create') {
      (setFormData as React.Dispatch<React.SetStateAction<StoreCreateDTO>>)((prev) => ({
        ...prev,
        actif: checked
      }));
    } else {
      (setFormData as React.Dispatch<React.SetStateAction<Partial<Store>>>)((prev) => ({
        ...prev,
        actif: checked
      }));
    }
  };

  return (
    <div className="grid gap-4 py-4">
      {/* Nom et Email */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="nom">Nom du magasin</Label>
          <Input
            id="nom"
            name="nom"
            value={formData.nom || ''}
            onChange={handleChange}
            placeholder="Mon Magasin"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email || ''}
            onChange={handleChange}
            placeholder="contact@monmagasin.com"
          />
        </div>
      </div>

      {/* Adresse */}
      <div className="space-y-2">
        <Label htmlFor="adresse">Adresse</Label>
        <Input
          id="adresse"
          name="adresse"
          value={formData.adresse || ''}
          onChange={handleChange}
          placeholder="123 rue du Commerce"
        />
      </div>

      {/* Code postal, Ville, Pays */}
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="code_postal">Code postal</Label>
          <Input
            id="code_postal"
            name="code_postal"
            value={formData.code_postal || ''}
            onChange={handleChange}
            placeholder="75000"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ville">Ville</Label>
          <Input
            id="ville"
            name="ville"
            value={formData.ville || ''}
            onChange={handleChange}
            placeholder="Paris"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pays">Pays</Label>
          <Input
            id="pays"
            name="pays"
            value={formData.pays || ''}
            onChange={handleChange}
            placeholder="France"
          />
        </div>
      </div>

      {/* Téléphone et Site web */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="telephone">Téléphone</Label>
          <Input
            id="telephone"
            name="telephone"
            value={formData.telephone || ''}
            onChange={handleChange}
            placeholder="+33 1 23 45 67 89"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="site_web">Site web</Label>
          <Input
            id="site_web"
            name="site_web"
            value={formData.site_web || ''}
            onChange={handleChange}
            placeholder="https://www.monmagasin.com"
          />
        </div>
      </div>

      {/* Logo URL */}
      <div className="space-y-2">
        <Label htmlFor="logo">URL du logo</Label>
        <Input
          id="logo"
          name="logo"
          value={formData.logo || ''}
          onChange={handleChange}
          placeholder="https://example.com/logo.png"
        />
      </div>

      {/* Statut actif */}
      <div className="flex items-center space-x-2">
        <Switch
          id="actif"
          checked={formData.actif}
          onCheckedChange={handleSwitchChange}
        />
        <Label htmlFor="actif">Magasin actif</Label>
      </div>
    </div>
  )
} 