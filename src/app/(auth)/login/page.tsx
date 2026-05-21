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
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import axios from "axios";
import { colors } from "@/utils/colors";
import Image from "next/image";
import { axiosConfig ,API_URL} from "@/lib/axios-config";

// Schéma de validation avec Zod ================
const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  mot_de_passe: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});

// Fonction de connexion
export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isPageLoaded, setIsPageLoaded] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => {
      setIsPageLoaded(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      mot_de_passe: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    if (!mounted) return;
    
    setLoading(true);
    //const apiUrl = API_URL + '/api/auth/login';
// Si BACKEND_URL est undefined, ça donne "undefined/api/auth/login"

console.log("API_URL:", API_URL);
//console.log("URL complète:", `${API_URL}/api/auth/login`);

    try {
      const response = await axios.post(`${API_URL}/api/auth/login`,
        values,
       axiosConfig()
      );

      if (response.status === 200) {
        if (typeof window !== 'undefined') {
          localStorage.setItem("authToken", response.data.token);
          localStorage.setItem("userId", response.data.user.id);
        }

        toast.success("Connexion réussie!", {
          description: "Vous êtes connecté avec succès.",
          duration: 3000,
          position: "top-right",
          icon: "✅",
          style: { backgroundColor: "green", color: "white" },
        });

        if (response.data.user.type_utilisateur === "ADMIN") {
          router.push("/admin/dashboard");
        } else {
          router.push("/dashboard");
        }
      }
    } catch (error: any) {
      console.error("Erreur lors de la connexion :", error);
      toast.error("Erreur de connexion!", {
        description: error.response?.data?.message || "Une erreur interne est survenue.",
        duration: 3000,
        position: "top-right",
        icon: "❌",
        style: { backgroundColor: "red", color: "white" },
      });
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white flex flex-col" style={{ backgroundImage: `linear-gradient(to bottom, ${colors.orange}10, ${colors.orange}05, white)` }}>
      {/* Header avec retour */}
      <div className="w-full p-4 flex items-center">
        <button 
          onClick={() => router.push('/')}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Retour
        </button>
      </div>

      {/* Contenu principal */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div 
          className={`w-full max-w-md transition-all duration-700 ${
            isPageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <Image
                src="/images/logoMaduka2.png"
                alt="Logo"
                width={150}
                height={150}
                className="ml-0"
              />
            </div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: colors.darkGray }}>
              Connexion
            </h1>
            <p style={{ color: colors.darkGray }}>
              Connectez-vous à votre compte Maduka SP
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel style={{ color: colors.darkGray }}>Email</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="email@exemple.com"
                          {...field}
                          className="bg-gray-50 border-gray-200 focus:border-orange-500 focus:ring-orange-500"
                        />
                      </FormControl>
                      <FormMessage className="text-red-500" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="mot_de_passe"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel style={{ color: colors.darkGray }}>Mot de passe</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            {...field}
                            className="bg-gray-50 border-gray-200 focus:border-orange-500 focus:ring-orange-500 pr-10"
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
                              </svg>
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage className="text-red-500" />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end">
                  <Link
                    href="/forgot-password"
                    className="text-sm hover:text-orange-600 transition-colors"
                    style={{ color: colors.darkGray }}
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>
                <Button
                  type="submit"
                  className="w-full text-white hover:bg-orange-700 transition-colors"
                  style={{ backgroundColor: colors.orange }}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Connexion en cours...
                    </>
                  ) : (
                    "Se connecter"
                  )}
                </Button>
              </form>
            </Form>
          </div>

          <div className="mt-6 text-center">
            <p style={{ color: colors.darkGray }}>
              Pas encore de compte ?{" "}
              <Link
                href="/register"
                className="font-medium hover:text-orange-700 transition-colors"
                style={{ color: colors.orange }}
              >
                S'inscrire
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
