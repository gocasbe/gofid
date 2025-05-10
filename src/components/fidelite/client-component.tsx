"use client"

import { Input } from '@/components/ui/input'
import { LoyaltyProgramCreateDTO } from '@/types/types.interface'
import { DatePicker } from '@/components/fidelite/datePicker'
import { ChangeEvent } from 'react'

interface ProgramFormProps {
  formData: LoyaltyProgramCreateDTO
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  setFormData: React.Dispatch<React.SetStateAction<LoyaltyProgramCreateDTO>>
}

export function ProgramForm({ formData, handleChange, setFormData }: ProgramFormProps) {
  const handleDateChange = (date: Date | undefined, field: 'date_debut' | 'date_fin') => {
  setFormData(prev => ({
    ...prev,
    [field]: date ? date.toISOString() : (field === 'date_debut' ? new Date().toISOString() : undefined)
  }))
}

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
          <label htmlFor="montant_declenchement" className="block text-sm font-medium text-gray-700">
            Montant déclenchement (€)
          </label>
          <Input
            id="montant_declenchement"
            name="montant_declenchement"
            type="number"
            min="0"
            step="0.01"
            value={formData.montant_declenchement}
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
          value={formData.description || ''}
          onChange={handleChange}
          rows={3}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          placeholder="Description détaillée du programme..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="points_attribues" className="block text-sm font-medium text-gray-700">
            Points attribués
          </label>
          <Input
            id="points_attribues"
            name="points_attribues"
            type="number"
            min="0"
            value={formData.points_attribues}
            onChange={handleChange}
            placeholder="10"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="seuil_points" className="block text-sm font-medium text-gray-700">
            Seuil de points
          </label>
          <Input
            id="seuil_points"
            name="seuil_points"
            type="number"
            min="0"
            value={formData.seuil_points}
            onChange={handleChange}
            placeholder="100"
          />
        </div>
      </div>

   <div className="grid grid-cols-2 gap-4">
  <div className="space-y-2">
    <label htmlFor="date_debut" className="block text-sm font-medium text-gray-700">
      Date de début
    </label>
    <DatePicker
      selected={formData.date_debut ? new Date(formData.date_debut) : undefined}
      onChange={(date) => handleDateChange(date, 'date_debut')}
    />
  </div>
  <div className="space-y-2">
    <label htmlFor="date_fin" className="block text-sm font-medium text-gray-700">
      Date de fin (optionnelle)
    </label>
    <DatePicker
      selected={formData.date_fin ? new Date(formData.date_fin) : undefined}
      onChange={(date) => handleDateChange(date, 'date_fin')}
      isClearable
      placeholderText="Indéfinie"
    />
  </div>
</div>
    </div>
  )
}