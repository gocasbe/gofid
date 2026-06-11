'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { toast } from 'sonner';
import { Loader2, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '@/lib/axios-config';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { colors } from '@/utils/colors';
import Image from "next/image";

// Schema de validation
const resetPasswordSchema = z.object({
  email: z.string().email("Email invalide"),
  nouveau_mot_de_passe: z.string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères")
    .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule")
    .regex(/[a-z]/, "Le mot de passe doit contenir au moins une minuscule")
    .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre"),
  confirmer_mot_de_passe: z.string()
}).refine((data) => data.nouveau_mot_de_passe === data.confirmer_mot_de_passe, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmer_mot_de_passe"],
});

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [isPageLoaded, setIsPageLoaded] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const emailFromUrl = searchParams.get('email') || "";

  // Animation de chargement de la page
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageLoaded(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Rediriger si pas de token
  useEffect(() => {
    if (!token) {
      router.push('/login');
      toast.error("Lien de réinitialisation invalide");
    }
  }, [token, router]);

  // Initialisation du formulaire
  const form = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: emailFromUrl,
      nouveau_mot_de_passe: "",
      confirmer_mot_de_passe: "",
    },
  });

  useEffect(() => {
    if (emailFromUrl) {
      form.setValue("email", emailFromUrl);
    }
  }, [emailFromUrl, form]);

  // Soumission du formulaire
  const onSubmit = async (data: ResetPasswordFormData) => {
    setIsSubmitting(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/reset-password`, {
        email: data.email,
        nouveau_mot_de_passe: data.nouveau_mot_de_passe,
        token: token,
      });

      setResetSuccess(true);
      toast.success("Mot de passe réinitialisé", {
        description: "Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.",
      });

      // Rediriger vers la page de connexion après 3 secondes
      setTimeout(() => {
        router.push('/login');
      }, 3000);

    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Erreur lors de la réinitialisation du mot de passe";
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white flex flex-col" style={{ backgroundImage: `linear-gradient(to bottom, ${colors.orange}10, ${colors.orange}05, white)` }}>
      {/* Header avec retour */}
      <div className="w-full p-4 flex items-center">
        <button
          onClick={() => router.push('/login')}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Retour à la connexion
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
                priority
              />
            </div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: colors.darkGray }}>
              Réinitialisation du mot de passe
            </h1>
            <p style={{ color: colors.darkGray }}>
              Entrez votre email et choisissez un nouveau mot de passe
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            {resetSuccess ? (
              <div className="text-center">
                <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-100">
                  <h2 className="text-green-800 font-semibold mb-2">
                    Mot de passe réinitialisé !
                  </h2>
                  <p className="text-green-600">
                    Redirection vers la page de connexion...
                  </p>
                </div>
              </div>
            ) : (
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
                            type="email"
                            placeholder="votre@email.com"
                            className="bg-gray-50 border-gray-200 focus:border-orange-500 focus:ring-orange-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-red-500" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nouveau_mot_de_passe"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel style={{ color: colors.darkGray }}>Nouveau mot de passe</FormLabel>
                        <FormControl>
                          <PasswordInput
                            placeholder="••••••••"
                            className="bg-gray-50 border-gray-200 focus:border-orange-500 focus:ring-orange-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-red-500" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="confirmer_mot_de_passe"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel style={{ color: colors.darkGray }}>Confirmer le mot de passe</FormLabel>
                        <FormControl>
                          <PasswordInput
                            placeholder="••••••••"
                            className="bg-gray-50 border-gray-200 focus:border-orange-500 focus:ring-orange-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-red-500" />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-2 text-sm" style={{ color: colors.darkGray }}>
                    <p>Le mot de passe doit contenir :</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Au moins 8 caractères</li>
                      <li>Au moins une majuscule</li>
                      <li>Au moins une minuscule</li>
                      <li>Au moins un chiffre</li>
                    </ul>
                  </div>

                  <Button
                    type="submit"
                    className="w-full text-white hover:bg-orange-700 transition-colors"
                    style={{ backgroundColor: colors.orange }}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Réinitialisation en cours...
                      </>
                    ) : (
                      'Réinitialiser le mot de passe'
                    )}
                  </Button>
                </form>
              </Form>
            )}
          </div>

          <div className="mt-6 text-center">
            <p style={{ color: colors.darkGray }}>
              Vous vous souvenez de votre mot de passe ?{" "}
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
