"use client"

import * as React from "react"
import DatePicker, { registerLocale } from "react-datepicker"
import { fr } from 'date-fns/locale'
import "react-datepicker/dist/react-datepicker.css"
import { Input } from '@/components/ui/input'
import { LoyaltyProgramCreateDTO } from '@/types/types.interface'
import { ChangeEvent, useState } from 'react'

// Enregistrer la locale française
registerLocale('fr', fr)

interface ProgramFormProps {
  formData: LoyaltyProgramCreateDTO
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  setFormData: React.Dispatch<React.SetStateAction<LoyaltyProgramCreateDTO>>
}

export function ProgramForm({ formData, handleChange, setFormData }: ProgramFormProps) {
  const [dateError, setDateError] = useState<string | null>(null)

  const handleDateChange = (date: Date | null, field: 'date_debut' | 'date_fin') => {
    const newFormData = { ...formData, [field]: date ? date.toISOString() : undefined }

    if (
      field === 'date_debut' &&
      formData.date_fin &&
      date &&
      new Date(formData.date_fin) < date
    ) {
      setDateError("La date de fin doit être postérieure à la date de début.")
    } else if (
      field === 'date_fin' &&
      formData.date_debut &&
      date &&
      date < new Date(formData.date_debut)
    ) {
      setDateError("La date de fin doit être postérieure à la date de début.")
    } else {
      setDateError(null)
    }

    setFormData(newFormData)
  }

  return (
    <div className="grid gap-4 py-4">
      {/* Name and Trigger Amount Fields */}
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
            // type="number"
            // min="0"
            // step="0.01"
            value={formData.montant_declenchement}
            onChange={handleChange}
            placeholder="10"
          />
        </div>
      </div>

      {/* Description Field */}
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

      {/* Points Fields */}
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
            step="0.01"
            value={formData.points_attribues}
            onChange={handleChange}
            placeholder="1"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="seuil_points" className="block text-sm font-medium text-gray-700">
            Seuil de points
          </label>
          <Input
            id="seuil_points"
            name="seuil_points"
            // type="number"
            // min="0"
            value={formData.seuil_points}
            onChange={handleChange}
            placeholder="5"
          />
        </div>
      </div>

      {/* Date Fields */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="date_debut" className="block text-sm font-medium text-gray-700">
            Date de début
          </label>
          <DatePicker
            id="date_debut"
            selected={formData.date_debut ? new Date(formData.date_debut) : null}
            onChange={(date: Date | null) => handleDateChange(date, 'date_debut')}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            dateFormat="dd/MM/yyyy"
            locale="fr"
            placeholderText="Sélectionner une date"
            isClearable
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="date_fin" className="block text-sm font-medium text-gray-700">
            Date de fin (optionnelle)
          </label>
          <DatePicker
            id="date_fin"
            selected={formData.date_fin ? new Date(formData.date_fin) : null}
            onChange={(date: Date | null) => handleDateChange(date, 'date_fin')}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            dateFormat="dd/MM/yyyy"
            locale="fr"
            placeholderText="Indéfinie"
            isClearable
          />
          {dateError && (
            <p className="text-sm text-red-600">{dateError}</p>
          )}
        </div>
      </div>
    </div>
  )
}

