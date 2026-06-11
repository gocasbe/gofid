'use client';

import { useEffect, useState } from 'react';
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
import { Loader2, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '@/lib/axios-config';
import Link from 'next/link';
import { colors } from '@/utils/colors';
import Image from "next/image";
import { useRouter } from 'next/navigation';

// Schema de validation
const forgotPasswordSchema = z.object({
  email: z.string().email("Email invalide"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [resetLink, setResetLink] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<string | null>(null);
  const [isPageLoaded, setIsPageLoaded] = useState(false);
  const [challenge, setChallenge] = useState({ a: 0, b: 0, answer: "" });
  const router = useRouter();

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

  // Initialisation du formulaire
  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  // Soumission du formulaire
  const onSubmit = async (data: ForgotPasswordFormData) => {
    if (Number(challenge.answer) !== challenge.a + challenge.b) {
      toast.error("Veuillez résoudre la vérification humaine.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/request-password-reset`, {
        email: data.email,
      });

      const localResetLink = response.data?.resetToken
        ? `/reset-password?token=${encodeURIComponent(response.data.resetToken)}&email=${encodeURIComponent(data.email)}`
        : response.data?.resetLink || null;

      setResetLink(localResetLink);
      setEmailStatus(response.data?.email_status || null);
      setEmailSent(true);
      toast.success("Demande prise en compte", {
        description:
          response.data?.email_status === "sent"
            ? "Les instructions de réinitialisation ont été envoyées à votre adresse email."
            : "Un lien de réinitialisation local est disponible pour le développement.",
      });
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Erreur lors de l'envoi de l'email";
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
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
              Mot de passe oublié ?
            </h1>
            <p style={{ color: colors.darkGray }}>
              Entrez votre email pour recevoir les instructions de réinitialisation
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            {emailSent ? (
              <div className="text-center">
                <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-100">
                  <h2 className="text-green-800 font-semibold mb-2">
                    Email envoyé !
                  </h2>
                  <p className="text-green-600">
                    {emailStatus === "sent"
                      ? "Vérifiez votre boîte de réception et suivez les instructions pour réinitialiser votre mot de passe."
                      : "L'email n'a pas été envoyé en local. Utilisez le lien de développement ci-dessous."}
                  </p>
                </div>
                {resetLink && (
                  <div className="mb-6 rounded-lg border border-orange-200 bg-orange-50 p-4 text-left">
                    <p className="mb-3 text-sm font-medium text-orange-900">
                      Lien de réinitialisation local
                    </p>
                    <a
                      href={resetLink}
                      className="break-all text-sm font-semibold text-orange-700 hover:text-orange-900"
                    >
                      {resetLink}
                    </a>
                  </div>
                )}
                <Button
                  type="button"
                  className="w-full text-white hover:bg-orange-700 transition-colors"
                  style={{ backgroundColor: colors.orange }}
                  onClick={() => {
                    setEmailSent(false);
                    setResetLink(null);
                    setEmailStatus(null);
                  }}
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

                  <div className="space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <label className="text-sm font-medium" style={{ color: colors.darkGray }}>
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
                      className="bg-white"
                      placeholder="Votre réponse"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full text-white hover:bg-orange-700 transition-colors"
                    style={{ backgroundColor: colors.orange }}
                    disabled={isSubmitting || !challenge.a || Number(challenge.answer) !== challenge.a + challenge.b}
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
