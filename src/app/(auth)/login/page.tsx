"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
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
import { axiosConfig, API_URL } from "@/lib/axios-config";
import { GoogleLogin } from "@react-oauth/google";
import { getHomeForRole, saveSession } from "@/lib/session";
import ThemeToggle from "@/components/ThemeToggle";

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
  const [mounted, setMounted] = useState(false);
  const [isPageLoaded, setIsPageLoaded] = useState(false);
  const googleEnabled = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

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
    try {
      const response = await axios.post(
        `${API_URL}/api/auth/login`,
        values,
        axiosConfig(),
      );

      if (response.status === 200) {
        saveSession(response.data.token, response.data.user);

        toast.success("Connexion réussie!", {
          description: "Vous êtes connecté avec succès.",
          duration: 3000,
          position: "top-right",
          icon: "✅",
          style: { backgroundColor: "green", color: "white" },
        });

        router.push(getHomeForRole(response.data.user.type_utilisateur));
      }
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
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (idToken?: string) => {
    if (!idToken) {
      toast.error("Connexion Google impossible");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/google`, {
        id_token: idToken,
      });

      saveSession(response.data.token, response.data.user);
      toast.success("Connexion Google réussie");
      router.push(getHomeForRole(response.data.user.type_utilisateur));
    } catch (error: any) {
      toast.error("Erreur Google", {
        description:
          error.response?.data?.message || "La connexion Google a échoué.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div
      className="min-h-screen bg-white flex flex-col dark:bg-[#151515]"
      style={{
        backgroundImage: `linear-gradient(to bottom, ${colors.orange}10, ${colors.orange}05, white)`,
      }}
    >
      {/* Header avec retour */}
      <div className="w-full p-4 flex items-center justify-between">
        <button
          onClick={() => router.push("/")}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Retour
        </button>
        <ThemeToggle compact />
      </div>

      {/* Contenu principal */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div
          className={`w-full max-w-md transition-all duration-700 ${
            isPageLoaded
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4"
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
                priority
              />
            </div>
            <h1
              className="text-3xl font-bold mb-2 dark:text-white"
              style={{ color: colors.darkGray }}
            >
              Connexion
            </h1>
            <p className="dark:text-white/70" style={{ color: colors.darkGray }}>
              Connectez-vous à votre compte Maduka SP
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 dark:border-white/10 dark:bg-[#232323]">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="dark:text-white/80" style={{ color: colors.darkGray }}>
                        Email
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="email@exemple.com"
                          {...field}
                          className="bg-gray-50 border-gray-200 focus:border-orange-500 focus:ring-orange-500 dark:border-white/10 dark:bg-white/10 dark:text-white"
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
                      <FormLabel className="dark:text-white/80" style={{ color: colors.darkGray }}>
                        Mot de passe
                      </FormLabel>
                      <FormControl>
                        <PasswordInput
                          {...field}
                          className="bg-gray-50 border-gray-200 focus:border-orange-500 focus:ring-orange-500 dark:border-white/10 dark:bg-white/10 dark:text-white"
                        />
                      </FormControl>
                      <FormMessage className="text-red-500" />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end">
                  <Link
                    href="/forgot-password"
                    className="text-sm hover:text-orange-600 transition-colors dark:text-white/70"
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
            {googleEnabled && (
              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-white/50">
                  <span className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
                  <span>ou</span>
                  <span className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
                </div>
                <div className="flex justify-center">
                  <GoogleLogin
                    onSuccess={(credentialResponse) =>
                      handleGoogleSuccess(credentialResponse.credential)
                    }
                    onError={() => toast.error("Connexion Google annulée")}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 text-center">
            <p className="dark:text-white/70" style={{ color: colors.darkGray }}>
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
