"use client";

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { API_URL } from '@/lib/axios-config';
import { colors } from '@/utils/colors';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get('token');
      const email = searchParams.get('email');

      if (!token && !email) {
        toast.error('Lien de vérification invalide');
        setIsVerifying(false);
        return;
      }

      try {
        await axios.post(`${API_URL}/api/auth/verify-email`, { token });
        setIsSuccess(true);
        toast.success('Email vérifié avec succès !');
      } catch (error: any) {
        console.error('Erreur lors de la vérification:', error);
        toast.error(error.response?.data?.message || 'Erreur lors de la vérification');
      } finally {
        setIsVerifying(false);
      }
    };

    verifyEmail();
  }, [searchParams]);

  return (
    <div className="container flex items-center justify-center min-h-screen py-10" style={{ backgroundImage: `linear-gradient(to bottom, ${colors.orange}10, ${colors.orange}05, white)` }}>
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center">Vérification de l'email</CardTitle>
          <CardDescription className="text-center">
            {isVerifying
              ? 'Vérification de votre adresse email en cours...'
              : isSuccess
              ? 'Votre email a été vérifié avec succès !'
              : 'La vérification a échoué.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {isVerifying ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : (
            <>
              {isSuccess ? (
                <Button onClick={() => router.push('/login')}>
                  Se connecter
                </Button>
              ) : (
                <Button onClick={() => router.push('/register')}>
                  Retour à l'inscription
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense 
      fallback={
        <div className="container flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}