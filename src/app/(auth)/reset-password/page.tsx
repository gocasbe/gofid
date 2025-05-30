'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '@/lib/axios-config';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { GofidLogoLongDark } from '@/components/Gofid-logo';
import { mainColor } from '@/utils/colors';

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
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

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
      email: "",
      nouveau_mot_de_passe: "",
      confirmer_mot_de_passe: "",
    },
  });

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
    <div className="min-h-screen bg-gray-800 to-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-100">
          <Link href="/" className="inline-block mb-8">
            <GofidLogoLongDark width={150} height={60} />
          </Link>
          <h1 className={`text-2xl font-bold text-[${mainColor}] mb-2`}>
            Réinitialisation du mot de passe
          </h1>
          <p className="text-gray-500">
            Entrez votre email et choisissez un nouveau mot de passe
          </p>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
          {resetSuccess ? (
            <div className="text-center">
              <div className="mb-4 p-4 bg-green-50 rounded-lg">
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
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="votre@email.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nouveau_mot_de_passe"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nouveau mot de passe</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmer_mot_de_passe"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirmer le mot de passe</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-2 text-sm text-gray-500">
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
                  className={`w-full bg-[${mainColor}]`}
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

          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Retour à la connexion
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
} 