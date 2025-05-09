/* eslint-disable react-hooks/rules-of-hooks */
"use client" // Ajoutez cette directive au début du fichier

/* eslint-disable @typescript-eslint/no-unused-vars */
import { Input } from '@/components/ui/input'

import { Store, LoyaltyProgram, LoyaltyProgramCreateDTO } from '@/types/types.interface'
import { DatePicker } from '@/components/fidelite/datePicker' // Assurez-vous que le chemin est correct



// Composant de formulaire réutilisable
export default function ProgramForm({ 
  formData, 
  handleChange, 
  setFormData 
}: {
  formData: LoyaltyProgramCreateDTO,
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void,
  setFormData: React.Dispatch<React.SetStateAction<LoyaltyProgramCreateDTO>>
}) {
  return (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="nom" className="block text-sm font-medium text-gray-700">
            Nom du programme
          </label>
          <Input
            id="nom"
            name="nom"
            value={formData.nom}
            onChange={handleChange}
            placeholder="Programme Premium"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="taux_conversion" className="block text-sm font-medium text-gray-700">
            Taux de conversion (€ par point)
          </label>
          <Input
            id="taux_conversion"
            name="taux_conversion"
            type="number"
            value={formData.taux_conversion}
            onChange={handleChange}
            placeholder="10"
          />
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          placeholder="Description détaillée du programme..."
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="seuil_palier" className="block text-sm font-medium text-gray-700">
            Seuil de palier (points)
          </label>
          <Input
            id="seuil_palier"
            name="seuil_palier"
            type="number"
            value={formData.seuil_palier}
            onChange={handleChange}
            placeholder="100"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="bonus_palier" className="block text-sm font-medium text-gray-700">
            Bonus de palier (points)
          </label>
          <Input
            id="bonus_palier"
            name="bonus_palier"
            type="number"
            value={formData.bonus_palier}
            onChange={handleChange}
            placeholder="10"
          />
        </div>
      </div>
      {/* <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="date_debut" className="block text-sm font-medium text-gray-700">
            Date de début
          </label>
          <DatePicker
            selected={formData.date_debut}
            onChange={(date: Date) => setFormData(prev => ({ ...prev, date_debut: date }))}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="date_fin" className="block text-sm font-medium text-gray-700">
            Date de fin (optionnelle)
          </label>
          <DatePicker
            selected={formData.date_fin}
            onChange={(date: Date) => setFormData(prev => ({ ...prev, date_fin: date }))}
            isClearable
            placeholderText="Indéfinie"
          />
        </div>
      </div> */}


      {/* // Utilisation dans votre formulaire */}
<div className="grid grid-cols-2 gap-4">
  <div className="space-y-2">
    <label htmlFor="date_debut" className="block text-sm font-medium text-gray-700">
      Date de début
    </label>
    <DatePicker
      selected={formData.date_debut}
      onChange={(date) => setFormData(prev => ({ ...prev, date_debut: date || new Date() }))}
    />
  </div>
  <div className="space-y-2">
    <label htmlFor="date_fin" className="block text-sm font-medium text-gray-700">
      Date de fin (optionnelle)
    </label>
    <DatePicker
      selected={formData.date_fin}
      onChange={(date) => setFormData(prev => ({ ...prev, date_fin: date || undefined }))}
      isClearable
      placeholderText="Indéfinie"
    />
  </div>
</div>

    </div>
  )
}