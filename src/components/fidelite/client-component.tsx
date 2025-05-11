"use client"

import * as React from "react"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { Input } from '@/components/ui/input'
import { LoyaltyProgramCreateDTO } from '@/types/types.interface'
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ChangeEvent, useState } from 'react'

interface ProgramFormProps {
  formData: LoyaltyProgramCreateDTO
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  setFormData: React.Dispatch<React.SetStateAction<LoyaltyProgramCreateDTO>>
}


export function ProgramForm({ formData, handleChange, setFormData }: ProgramFormProps) {
  const [dateError, setDateError] = useState<string | null>(null)
  const [dateDebut, setDateDebut] = useState<Date | undefined>()
  const [dateFin, setDateFin] = useState<Date | undefined>()

  const handleDateChange = (date: Date | undefined, field: 'date_debut' | 'date_fin') => {
    const newFormData = { ...formData, [field]: date ? date.toISOString() : undefined }

    if (
      field === 'date_debut' &&
      dateFin &&
      date &&
      new Date(dateFin) < date
    ) {
      setDateError("La date de fin doit être postérieure à la date de début.")
    } else if (
      field === 'date_fin' &&
      dateDebut &&
      date &&
      date < new Date(dateDebut)
    ) {
      setDateError("La date de fin doit être postérieure à la date de début.")
    } else {
      setDateError(null)
    }

    setFormData(newFormData)
    if (field === 'date_debut') {
      setDateDebut(date)
    } else {
      setDateFin(date)
    }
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
            type="number"
            min="0"
            step="0.01"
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
            type="number"
            min="0"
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
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={`w-full justify-start text-left font-normal ${!dateDebut ? "text-muted-foreground" : ""}`}
              >
                <CalendarIcon />
                {dateDebut ? format(dateDebut, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dateDebut}
                onSelect={(date) => handleDateChange(date, 'date_debut')}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
        <div className="space-y-2">
          <label htmlFor="date_fin" className="block text-sm font-medium text-gray-700">
            Date de fin (optionnelle)
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={`w-full justify-start text-left font-normal ${!dateFin ? "text-muted-foreground" : ""}`}
              >
                <CalendarIcon />
                {dateFin ? format(dateFin, "PPP") : <span>Indéfinie</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={dateFin}
                onSelect={(date) => handleDateChange(date, 'date_fin')}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {dateError && (
            <p className="text-sm text-red-600">{dateError}</p>
          )}
        </div>
      </div>
    </div>
  )
}

// "use client"

// import { Input } from '@/components/ui/input'
// import { LoyaltyProgramCreateDTO } from '@/types/types.interface'
// import { DatePicker } from '@/components/fidelite/datePicker'
// import { ChangeEvent, useState } from 'react'

// interface ProgramFormProps {
//   formData: LoyaltyProgramCreateDTO
//   handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
//   setFormData: React.Dispatch<React.SetStateAction<LoyaltyProgramCreateDTO>>
// }

// export function ProgramForm({ formData, handleChange, setFormData }: ProgramFormProps) {
//   const [dateError, setDateError] = useState<string | null>(null)

//   const handleDateChange = (date: Date | undefined, field: 'date_debut' | 'date_fin') => {
//     const newFormData = { ...formData, [field]: date ? date.toISOString() : undefined }


//     if (
//       field === 'date_debut' &&
//       formData.date_fin &&
//       date &&
//       new Date(formData.date_fin) < date
//     ) {
//       setDateError("La date de fin doit être postérieure à la date de début.")
//     } else if (
//       field === 'date_fin' &&
//       formData.date_debut &&
//       date &&
//       date < new Date(formData.date_debut)
//     ) {
//       setDateError("La date de fin doit être postérieure à la date de début.")
//     } else {
//       setDateError(null)
//     }

//     setFormData(newFormData)
//   }

//   return (
//     <div className="grid gap-4 py-4">
//       {/* ... (champs texte comme précédemment) */}

//        <div className="grid grid-cols-2 gap-4">
//         <div className="space-y-2">
//           <label htmlFor="nom" className="block text-sm font-medium text-gray-700">
//             Nom du programme
//           </label>
//           <Input
//             id="nom"
//             name="nom"
//             value={formData.nom}
//             onChange={handleChange}
//             placeholder="Programme Premium"
//           />
//         </div>
//         <div className="space-y-2">
//           <label htmlFor="montant_declenchement" className="block text-sm font-medium text-gray-700">
//             Montant déclenchement (€)
//           </label>
//           <Input
//             id="montant_declenchement"
//             name="montant_declenchement"
//             type="number"
//             min="0"
//             step="0.01"
//             value={formData.montant_declenchement}
//             onChange={handleChange}
//             placeholder="10"
//           />
//         </div>
//       </div>

//       <div className="space-y-2">
//         <label htmlFor="description" className="block text-sm font-medium text-gray-700">
//           Description
//         </label>
//         <textarea
//           id="description"
//           name="description"
//           value={formData.description || ''}
//           onChange={handleChange}
//           rows={3}
//           className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
//           placeholder="Description détaillée du programme..."
//         />
//       </div>

//       <div className="grid grid-cols-2 gap-4">
//         <div className="space-y-2">
//           <label htmlFor="points_attribues" className="block text-sm font-medium text-gray-700">
//             Points attribués
//           </label>
//           <Input
//             id="points_attribues"
//             name="points_attribues"
//             type="number"
//             min="0"
//             value={formData.points_attribues}
//             onChange={handleChange}
//             placeholder="1"
//           />
//         </div>
//         <div className="space-y-2">
//           <label htmlFor="seuil_points" className="block text-sm font-medium text-gray-700">
//             Seuil de points
//           </label>
//           <Input
//             id="seuil_points"
//             name="seuil_points"
//             type="number"
//             min="0"
//             value={formData.seuil_points}
//             onChange={handleChange}
//             placeholder="5"
//           />
//         </div>
//       </div>
// {/* date */}
//       <div className="grid grid-cols-2 gap-4">
//         <div className="space-y-2">
//           <label htmlFor="date_debut" className="block text-sm font-medium text-gray-700">
//             Date de début
//           </label>
//           <DatePicker
//             selected={formData.date_debut ? new Date(formData.date_debut) : undefined}
//             onChange={(date) => handleDateChange(date, 'date_debut')}
//           />
//         </div>
//         <div className="space-y-2">
//           <label htmlFor="date_fin" className="block text-sm font-medium text-gray-700">
//             Date de fin (optionnelle)
//           </label>
//           <DatePicker
//             selected={formData.date_fin ? new Date(formData.date_fin) : undefined}
//             onChange={(date) => handleDateChange(date, 'date_fin')}
//             isClearable
//             placeholderText="Indéfinie"
//           />
//           {dateError && (
//             <p className="text-sm text-red-600">{dateError}</p>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }
