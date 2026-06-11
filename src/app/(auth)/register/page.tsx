/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useState, useEffect } from "react";
import axios from "axios";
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
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { colors } from "@/utils/colors";
import Image from "next/image";
import { API_URL } from "@/lib/axios-config";
import { GoogleLogin } from "@react-oauth/google";
import { getHomeForRole, saveSession } from "@/lib/session";
import ThemeToggle from "@/components/ThemeToggle";
// const url = process.env.BACKEND_URL;

// console.log("URL:", url);

const registerSchema = z
  .object({
    prenom: z.string().min(2, "Le prénom doit contenir au moins 2 caractères"),
    nom: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
    email: z.string().email("Email invalide"),
    telephone: z.string().min(8, "Numéro de télételephone invalide"),
    mot_de_passe: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères")
      .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule")
      .regex(/[a-z]/, "Le mot de passe doit contenir au moins une minuscule")
      .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre"),
    confirmation_mot_de_passe: z.string(),
    role: z.enum(["CLIENT"]),
    gdpr_accepted: z.boolean().refine((value) => value === true, {
      message: "Vous devez accepter les conditions de confidentialité",
    }),
  })
  .refine((data) => data.mot_de_passe === data.confirmation_mot_de_passe, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmation_mot_de_passe"],
  });

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [isPageLoaded, setIsPageLoaded] = useState(false);
  const [challenge, setChallenge] = useState({ a: 0, b: 0, answer: "" });
  const router = useRouter();
  const googleEnabled = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

  // Animation de chargement de la page
  useEffect(() => {
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 2;
    setChallenge({ a, b, answer: "" });

    const timer = setTimeout(() => {
      setIsPageLoaded(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      prenom: "",
      nom: "",
      email: "",
      telephone: "",
      mot_de_passe: "",
      confirmation_mot_de_passe: "",
      role: "CLIENT",
      gdpr_accepted: false,
    },
  });

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    if (Number(challenge.answer) !== challenge.a + challenge.b) {
      toast.error("Veuillez résoudre la vérification humaine.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/auth/register`, {
        nom: values.nom,
        prenom: values.prenom,
        email: values.email,
        telephone: values.telephone,
        mot_de_passe: values.mot_de_passe,
        type_utilisateur: values.role,
        gdpr_accepted: values.gdpr_accepted,
      });

      toast.success("Inscription réussie!", {
        description: "Veuillez vérifier votre email pour activer votre compte.",
        duration: 3000,
        position: "top-right",
        icon: "✅",
        style: { backgroundColor: "green", color: "white" },
      });

      // Rediriger vers la page de connexion
      router.push("/login");
    } catch (error: any) {
      toast.error("Erreur lors de l'inscription!", {
        description: error.response?.data?.message || "Une erreur est survenue",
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
      toast.error("Inscription Google impossible");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/google`, {
        id_token: idToken,
      });

      saveSession(response.data.token, response.data.user);
      toast.success("Compte Google connecté", {
        description: "Votre espace GOFID est prêt.",
      });
      router.push(getHomeForRole(response.data.user.type_utilisateur));
    } catch (error: any) {
      toast.error("Erreur Google", {
        description:
          error.response?.data?.message || "L'inscription Google a échoué.",
      });
    } finally {
      setLoading(false);
    }
  };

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
              Inscription
            </h1>
            <p className="dark:text-white/70" style={{ color: colors.darkGray }}>
              Créez votre compte Maduka SP
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 dark:border-white/10 dark:bg-[#232323]">
            {googleEnabled && (
              <div className="mb-6 space-y-4">
                <div className="flex justify-center">
                  <GoogleLogin
                    text="signup_with"
                    onSuccess={(credentialResponse) =>
                      handleGoogleSuccess(credentialResponse.credential)
                    }
                    onError={() => toast.error("Inscription Google annulée")}
                  />
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-white/50">
                  <span className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
                  <span>ou inscription par email</span>
                  <span className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
                </div>
              </div>
            )}
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel className="dark:text-white/80" style={{ color: colors.darkGray }}>
                        Type de compte
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-gray-50 border-gray-200 focus:border-orange-500 focus:ring-orange-500 dark:border-white/10 dark:bg-white/10 dark:text-white">
                            <SelectValue placeholder="Sélectionnez un type de compte" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="CLIENT">CLIENT</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-red-500" />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="prenom"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-white/80" style={{ color: colors.darkGray }}>
                          Prénom
                        </FormLabel>
                        <FormControl>
                          <Input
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
                    name="nom"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="dark:text-white/80" style={{ color: colors.darkGray }}>
                          Nom
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            className="bg-gray-50 border-gray-200 focus:border-orange-500 focus:ring-orange-500 dark:border-white/10 dark:bg-white/10 dark:text-white"
                          />
                        </FormControl>
                        <FormMessage className="text-red-500" />
                      </FormItem>
                    )}
                  />
                </div>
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
                          type="email"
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
                  name="telephone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="dark:text-white/80" style={{ color: colors.darkGray }}>
                        Téléphone
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="tel"
                          placeholder="06 12 34 56 78"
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
                <FormField
                  control={form.control}
                  name="confirmation_mot_de_passe"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="dark:text-white/80" style={{ color: colors.darkGray }}>
                        Confirmer le mot de passe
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

                <div
                  className="space-y-2 text-sm dark:text-white/70"
                  style={{ color: colors.darkGray }}
                >
                  <p>Le mot de passe doit contenir :</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Au moins 8 caractères</li>
                    <li>Au moins une majuscule</li>
                    <li>Au moins une minuscule</li>
                    <li>Au moins un chiffre</li>
                  </ul>
                </div>

                <FormField
                  control={form.control}
                  name="gdpr_accepted"
                  render={({ field }) => (
                    <FormItem className="flex items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-white/10 dark:bg-white/10">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={(checked) =>
                            field.onChange(checked === true)
                          }
                          className="mt-0.5"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel className="dark:text-white/80" style={{ color: colors.darkGray }}>
                          J'accepte que mes données soient utilisées pour créer
                          et gérer mon compte fidélité.
                        </FormLabel>
                        <FormMessage className="text-red-500" />
                      </div>
                    </FormItem>
                  )}
                />

                <div className="space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-white/10 dark:bg-white/10">
                  <label className="text-sm font-medium dark:text-white/80" style={{ color: colors.darkGray }}>
                    Vérification humaine: {challenge.a ? `${challenge.a} + ${challenge.b}` : "..."} =
                  </label>
                  <Input
                    inputMode="numeric"
                    value={challenge.answer}
                    onChange={(event) =>
                      setChallenge((current) => ({
                        ...current,
                        answer: event.target.value,
                      }))
                    }
                    className="bg-white dark:border-white/10 dark:bg-[#151515] dark:text-white"
                    placeholder="Votre réponse"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full text-white hover:bg-orange-700 transition-colors"
                  style={{ backgroundColor: colors.orange }}
                  disabled={loading || !challenge.a || Number(challenge.answer) !== challenge.a + challenge.b}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Inscription en cours...
                    </>
                  ) : (
                    "S'inscrire"
                  )}
                </Button>
              </form>
            </Form>
          </div>

          <div className="mt-6 text-center">
            <p className="dark:text-white/70" style={{ color: colors.darkGray }}>
              Déjà un compte ?{" "}
              <Link
                href="/login"
                className="font-medium hover:text-orange-700 transition-colors"
                style={{ color: colors.orange }}
              >
                Se connecter
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
