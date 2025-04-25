"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useState } from "react"; // Pour gérer le loader
import axios from "axios"; // Importer axios
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation"; // Add this import at the top of the file
// import dotenv from 'dotenv';

// dotenv.config(); // Charger les variables d'environnement
const url = process.env.BACKEND_URL;

console.log("URL:", url); // Affiche l'URL dans la console pour le debug

const registerSchema = z.object({
  prenom: z.string().min(2, "Le prénom doit contenir au moins 2 caractères"),
  nom: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  email: z.string().email("Email invalide"),
  telephone: z.string().min(8, "Numéro de télételephone invalide"),
  mot_de_passe: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
  role: z.enum(["CLIENT"]),
});

export default function RegisterPage() {
  const [loading, setLoading] = useState(false); // État pour le loader
  const router = useRouter(); // Add this line inside your component
  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      prenom: "",
      nom: "",
      email: "",
      telephone: "",
      mot_de_passe: "",
      role: "CLIENT",
    },
  });

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    console.log(values); // Affiche les valeurs du formulaire dans la console pour le debug
    setLoading(true); // Afficher le loader
  
    try {
      // Envoi des données à l'API d'enregistrement
      const response = await axios.post(`${process.env.BACKEND_URL}/api/auth/register`, values, {
        headers: {
          "Content-Type": "application/json",
        },
      });
  
      // Vérifier la réponse de l'API
      if (response.status === 200 || response.data.user) {
        // Si l'inscription est réussie, rediriger vers la page de connexion
        //console.log("Data:",response.data)
        toast.success("Inscription réussie !");
        
        // Récupérer le token de la réponse
        const token = response.data.token; // Supposons que le token est dans response.data.token
  
        // Stocker le token dans le localStorage ou sessionStorage
        localStorage.setItem("authToken", token); // Utilisation de localStorage pour garder le token même après la fermeture du navigateur
        // sessionStorage.setItem("authToken", token); // Utilisation de sessionStorage pour le garder uniquement pendant la session du navigateur
  
        // Solution 1 : Redirection standard
        window.location.href = "/login"; // Force un rechargement complet
  
        // OU Solution 2 : Avec vérification du router
        if (typeof window !== "undefined") {
          router.push("/login");
          router.refresh(); // Force l'actualisation du cache
        }
  
        // Vider le formulaire (ici avec react-hook-form)
        form.reset(); // Assurez-vous d'importer et d'utiliser le hook `reset` de `useForm`
  
      } else {
        // Si une erreur survient, afficher un message d'erreur
        toast.error(response.data.message || "Une erreur est survenue.");
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Erreur lors de l'envoi des données :", error);
      toast.error(
        error.response?.data?.message || "Une erreur interne est survenue."
      );
    } finally {
      setLoading(false); // Masquer le loader après l'opération
    }
  };
  
  

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-gray-800 p-8 rounded-xl shadow-lg">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Inscription</h1>
          <p className="text-gray-400">Créez votre compte GoFid</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type de compte</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="bg-gray-700 text-white">
                        <SelectValue placeholder="Sélectionnez un type de compte" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="CLIENT">CLIENT</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="prenom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prénom</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-gray-700 text-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="nom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-gray-700 text-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="email@exemple.com"
                      {...field}
                      className="bg-gray-700 text-white"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="telephone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Télételephone</FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      placeholder="06 12 34 56 78"
                      {...field}
                      className="bg-gray-700 text-white"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="mot_de_passe"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mot de passe</FormLabel>
                  <FormControl>
                    <Input
                      type="mot_de_passe"
                      {...field}
                      className="bg-gray-700 text-white"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              variant="default"
              disabled={!form.formState.isValid}
              className={`w-full bg-blue-600 hover:bg-blue-700 text-lg font-medium rounded-full transition flex items-center justify-center ${
                form.formState.isSubmitting
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
            >
              {form.formState.isSubmitting && (
                <Loader2 className="animate-spin" />
              )}
              {loading ? "Enregistrement..." : "S'inscrire"}{" "}
            </Button>
            {/* <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-lg font-medium rounded-full transition"
              disabled={loading} // Désactive le bouton pendant le chargement
            >
              {loading ? "Enregistrement..." : "S'inscrire"}{" "}
             
            </Button> */}
          </form>
        </Form>
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400">
            Déjà un compte ?{" "}
            <Link href="/login" className="text-blue-400 hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// "use CLIENT";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import * as z from "zod";
// import Link from "next/link";
// import {
//     Form,
//     FormControl,
//     FormField,
//     FormItem,
//     FormLabel,
//     FormMessage,
// } from "@/components/ui/form";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// // Schéma de validation avec Zod
// const registerSchema = z.object({
//     prenom: z.string().min(2, "Le prénom doit contenir au moins 2 caractères"),
//     nom: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
//     email: z.string().email("Email invalide"),
//     telephone: z.string().min(10, "Numéro de télételephone invalide"),
//     mot_de_passe: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
//     role: z.enum(["CLIENT", "ADMIN", "admin"]),
// });

// export default function RegisterPage() {
//     const form = useForm<z.infer<typeof registerSchema>>({
//         resolver: zodResolver(registerSchema),
//         defaultValues: {
//             prenom: "",
//             nom: "",
//             email: "",
//             telephone: "",
//             mot_de_passe: "",
//             role: "CLIENT",
//         },
//     });

//     // Fonction appelée lors de la soumission du formulaire
//     const onSubmit = async (values: z.infer<typeof registerSchema>) => {
//         console.log(values); // Affiche les valeurs du formulaire dans la console pour le debug

//         try {
//             // Envoi des données à l'API d'enregistrement
//             const response = await fetch("/api/auth/register", {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json",
//                 },
//                 body: JSON.stringify(values), // Envoi des données sous forme de JSON
//             });

//             // Récupérer la réponse de l'API
//             const data = await response.json();

//             // Vérifier la réponse de l'API
//             if (response.ok) {
//                 // Si l'inscription est réussie, rediriger vers la page de connexion
//                 alert("Inscription réussie !");
//                 window.location.href = "/login"; // Rediriger l'utilisateur
//             } else {
//                 // Si une erreur survient, afficher un message d'erreur
//                 alert(data.message || "Une erreur est survenue lors de l'inscription");
//             }
//         } catch (error) {
//             console.error("Erreur lors de l'envoi des données :", error);
//             alert("Une erreur interne est survenue.");
//         }
//     };

//     return (
//         <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white flex items-center justify-center px-6">
//             <div className="w-full max-w-md bg-gray-800 p-8 rounded-xl shadow-lg">
//                 <div className="text-center mb-8">
//                     <h1 className="text-4xl font-bold mb-2">Inscription</h1>
//                     <p className="text-gray-400">Créez votre compte GoFid</p>
//                 </div>
//                 <Form {...form}>
//                     <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
//                         <FormField
//                             control={form.control}
//                             name="role"
//                             render={({ field }) => (
//                                 <FormItem>
//                                     <FormLabel>Type de compte</FormLabel>
//                                     <Select onValueChange={field.onChange} defaultValue={field.value}>
//                                         <FormControl>
//                                             <SelectTrigger className="bg-gray-700 text-white">
//                                                 <SelectValue placeholder="Sélectionnez un type de compte" />
//                                             </SelectTrigger>
//                                         </FormControl>
//                                         <SelectContent>
//                                             <SelectItem value="CLIENT">CLIENT</SelectItem>
//                                             <SelectItem value="ADMIN">ADMIN</SelectItem>
//                                         </SelectContent>
//                                     </Select>
//                                     <FormMessage />
//                                 </FormItem>
//                             )}
//                         />
//                         <div className="grid grid-cols-2 gap-4">
//                             <FormField
//                                 control={form.control}
//                                 name="prenom"
//                                 render={({ field }) => (
//                                     <FormItem>
//                                         <FormLabel>Prénom</FormLabel>
//                                         <FormControl>
//                                             <Input {...field} className="bg-gray-700 text-white" />
//                                         </FormControl>
//                                         <FormMessage />
//                                     </FormItem>
//                                 )}
//                             />
//                             <FormField
//                                 control={form.control}
//                                 name="nom"
//                                 render={({ field }) => (
//                                     <FormItem>
//                                         <FormLabel>Nom</FormLabel>
//                                         <FormControl>
//                                             <Input {...field} className="bg-gray-700 text-white" />
//                                         </FormControl>
//                                         <FormMessage />
//                                     </FormItem>
//                                 )}
//                             />
//                         </div>
//                         <FormField
//                             control={form.control}
//                             name="email"
//                             render={({ field }) => (
//                                 <FormItem>
//                                     <FormLabel>Email</FormLabel>
//                                     <FormControl>
//                                         <Input
//                                             type="email"
//                                             placeholder="email@exemple.com"
//                                             {...field}
//                                             className="bg-gray-700 text-white"
//                                         />
//                                     </FormControl>
//                                     <FormMessage />
//                                 </FormItem>
//                             )}
//                         />
//                         <FormField
//                             control={form.control}
//                             name="telephone"
//                             render={({ field }) => (
//                                 <FormItem>
//                                     <FormLabel>Télételephone</FormLabel>
//                                     <FormControl>
//                                         <Input
//                                             type="tel"
//                                             placeholder="06 12 34 56 78"
//                                             {...field}
//                                             className="bg-gray-700 text-white"
//                                         />
//                                     </FormControl>
//                                     <FormMessage />
//                                 </FormItem>
//                             )}
//                         />
//                         <FormField
//                             control={form.control}
//                             name="mot_de_passe"
//                             render={({ field }) => (
//                                 <FormItem>
//                                     <FormLabel>Mot de passe</FormLabel>
//                                     <FormControl>
//                                         <Input
//                                             type="mot_de_passe"
//                                             {...field}
//                                             className="bg-gray-700 text-white"
//                                         />
//                                     </FormControl>
//                                     <FormMessage />
//                                 </FormItem>
//                             )}
//                         />
//                         {/* // Ajoute d'un select pour le rôle */}
//                         <FormField
//                             control={form.control}
//                             name="role"
//                             render={({ field }) => (
//                                 <FormItem>
//                                     <FormLabel>Rôle</FormLabel>
//                                     <Select onValueChange={field.onChange} defaultValue={field.value}>
//                                         <FormControl>
//                                             <SelectTrigger className="bg-gray-700 text-white">
//                                                 <SelectValue placeholder="Sélectionnez un rôle" />
//                                             </SelectTrigger>
//                                         </FormControl>
//                                         <SelectContent>
//                                             <SelectItem value="CLIENT">CLIENT</SelectItem>
//                                             <SelectItem value="ADMIN">ADMIN</SelectItem>
//                                             <SelectItem value="admin">Admin</SelectItem>
//                                         </SelectContent>
//                                     </Select>
//                                     <FormMessage />
//                                 </FormItem>
//                             )}
//                         />
//                         <Button
//                             type="submit"
//                             className="w-full bg-blue-600 hover:bg-blue-700 text-lg font-medium rounded-full transition"
//                         >
//                             S'inscrire
//                         </Button>
//                     </form>
//                 </Form>
//                 <div className="mt-6 text-center">
//                     <p className="text-sm text-gray-400">
//                         Déjà un compte ?{" "}
//                         <Link href="/login" className="text-blue-400 hover:underline">
//                             Se connecter
//                         </Link>
//                     </p>
//                 </div>
//             </div>
//         </div>
//     );
// }
