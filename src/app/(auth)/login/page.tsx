/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from "react";
import axios from "axios";

// Schéma de validation avec Zod ================
const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  mot_de_passe: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});




// Fonction de connexion
export default function LoginPage() {
  
  // variables ==============================================
  const router = useRouter();
  // const onSubmit = async (values: z.infer<typeof loginSchema>) => {
  //   try {
  //     console.log(values);
  //     // Simulate an async login operation
  //     await new Promise((resolve) => setTimeout(resolve, 2000));
  //     toast.success("Connexion réussie !");
  //     router.push("/dashboard");
  //   } catch {
  //     toast.error("Une erreur s'est produite lors de la connexion.");
  //   }
  // };
  const {
    formState: { errors },
  } = useForm();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);



  // Fonctions ========================================================
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      mot_de_passe: "",
    },
  });

  // onsubmit
  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    await onSubmitLogin(values); // Utilisez la fonction onSubmitLogin définie ci-dessus
  };

  // Fonction de soumission du formulaire
  const onSubmitLogin = async (values: {
    email: string;
    mot_de_passe: string;
  }) => {
    console.log(values); // Affiche les valeurs du formulaire pour le debug
    setLoading(true); // Afficher le loader

    try {
      const token = localStorage.getItem("authToken");
     
      const response = await axios.post(
        `${process.env.BACKEND_URL}/api/auth/login`,
        values,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      // Vérifier la réponse de l'API
      if (response.status === 200) {
        // Si la connexion est réussie, on récupère le token
        const token = response.data.token;
        localStorage.setItem("userId", response.data.user.id)
        console.log("Token de connexion :", response.data);
        // Stocker le token dans le localStorage ou sessionStorage
        localStorage.setItem("authToken", token);
        localStorage.setItem("userId", response.data.user.id);

        // Afficher un message de succès
        toast.success("Connexion réussie!", {
          description: "Vous êtes connecté avec succès.",
          duration: 3000,
          position: "top-right",
          icon: "✅",
          style: { backgroundColor: "green", color: "white" },
        });
        // rediriger le user en fonction de son role
        if (response.data.user.type_utilisateur === "ADMIN") {
          router.push("/admin/dashboard");
        } else {
          router.push("/dashboard");
        }

        //  push vers client or admin dashboard
        // if(response.data.type_utilisateur === "CLIENT")
        
        //  router.push("/admin/dashboard"); // Redirection vers la page du tableau de bord
            } else {
        toast.error("Erreur de connexion!", {
          description: response.data.message || "Une erreur est survenue.",
          duration: 3000,
          position: "top-right",
          icon: "❌",
          style: { backgroundColor: "red", color: "white" },
        });
            }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          } catch (error: any) {
            console.error("Erreur lors de la connexion :", error);
            toast.error("Erreur de connexion!", {
        description:
          error.response?.data?.message || "Une erreur interne est survenue.",
        duration: 3000,
        position: "top-right",
        icon: "❌",
        style: { backgroundColor: "red", color: "white" },
            });
    } finally {
      setLoading(false); // Masquer le loader après l'opération
    }
  };


  // Affichage ==========================================================
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-gray-800 p-8 rounded-xl shadow-lg">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Connexion</h1>
          <p className="text-gray-400">Connectez-vous à votre compte GoFid</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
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
              name="mot_de_passe" 
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mot de passe</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        {...field}
                        className="bg-gray-700 text-white pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        {showPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        )}
                      </button>
                    </div>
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
              {form.formState.isSubmitting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>Se connecter</>
              )}
            </Button>
          </form>
        </Form>
        <div className="mt-6 text-center">
          <Link
            href="/forgot-mot_de_passe"
            className="text-sm text-gray-400 hover:text-blue-400"
          >
            Mot de passe oublié ?
          </Link>
          <p className="text-sm text-gray-400 mt-4">
            Pas encore de compte ?{" "}
            <Link href="/register" className="text-blue-400 hover:underline">
              S'inscrire
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
