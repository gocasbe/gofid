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
const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  mot_de_passe: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});
const url = process.env.BACKEND_URL || "http://localhost:5000"; // Ensure the correct environment variable is used

export default function LoginPage() {
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      mot_de_passe: "",
    },
  });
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
  const { formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    await onSubmitLogin(values); // Utilisez la fonction onSubmitLogin définie ci-dessus
  };

  const onSubmitLogin = async (values: { email: string, mot_de_passe: string }) => {
    console.log(values); // Affiche les valeurs du formulaire pour le debug
    setLoading(true); // Afficher le loader
  
    try {
      const token = localStorage.getItem("authToken");
      if (token) {
        // Si le token existe déjà, on peut rediriger l'utilisateur
        router.push("/dashboard"); // Rediriger vers la page d'accueil ou une page protégée 
        return;
      }
      // Vérifier si le token est valide
      const response2 = await axios.get(`${url}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response2.status === 200) { 
        console.log('Informations utilisateur :', response2.data.user);
        // Si le token est valide, rediriger l'utilisateur
        router.push("/dashboard");
        return;
      }
      // Si le token n'existe pas, on procède à la connexion
      // Afficher un message de chargement
      toast.loading("Connexion en cours...");
      // Envoi des données à l'API de connexion
      const response = await axios.post(`${url}/api/auth/login`, values, {
        headers: {
          "Content-Type": "application/json",
        },
      });
  
      // Vérifier la réponse de l'API
      if (response.status === 200) {
        // Si la connexion est réussie, on récupère le token
        const token = response.data.token; // Supposons que le token est dans response.data.token
  
        // Stocker le token dans le localStorage ou sessionStorage
        localStorage.setItem("authToken", token); // Utilisez localStorage ou sessionStorage selon vos besoins
  
        // Optionnel : Si vous souhaitez stocker l'utilisateur en même temps (par exemple, son nom)
        // localStorage.setItem("user", JSON.stringify(response.data.user));
  
        // Afficher un message de succès
        toast.success("Connexion réussie !");
  
        // Rediriger l'utilisateur vers la page d'accueil ou une page protégée
        router.push("/dashboard"); // Utilisez la page vers laquelle vous souhaitez rediriger
  
      } else {
        // Si une erreur survient (mauvais identifiants, etc.), afficher un message d'erreur
        toast.error(response.data.message || "Une erreur est survenue.");
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Erreur lors de la connexion :", error);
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
              Se connecter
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
