'use client';

import { useState } from 'react';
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
import { GofidLogoLongDark } from '@/components/Gofid-logo';
import { mainColor } from '@/utils/colors';

// Schema de validation
const forgotPasswordSchema = z.object({
  email: z.string().email("Email invalide"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  // Initialisation du formulaire
  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  // Soumission du formulaire
  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsSubmitting(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/request-password-reset`, {
        email: data.email,
      });

      setEmailSent(true);
      toast.success("Email envoyé", {
        description: "Les instructions de réinitialisation ont été envoyées à votre adresse email.",
      });
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Erreur lors de l'envoi de l'email";
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-8">
            <GofidLogoLongDark width={150} height={60} />
          </Link>
          <h1 className={`text-2xl font-bold text-[${mainColor}] mb-2`}>
            Mot de passe oublié ?
          </h1>
          <p className="text-gray-500">
            Entrez votre email pour recevoir les instructions de réinitialisation
          </p>
        </div>

        <div className="bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-100">
          {emailSent ? (
            <div className="text-center">
              <div className="mb-4 p-4 bg-green-50 rounded-lg">
                <h2 className="text-green-800 font-semibold mb-2">
                  Email envoyé !
                </h2>
                <p className="text-green-600">
                  Vérifiez votre boîte de réception et suivez les instructions pour réinitialiser votre mot de passe.
                </p>
              </div>
              <Button
                type="button"
                className={`w-full bg-[${mainColor}]`}
                onClick={() => setEmailSent(false)}
              >
                Renvoyer les instructions
              </Button>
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

                <Button
                  type="submit"
                  className={`w-full bg-[${mainColor}]`}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Envoi en cours...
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