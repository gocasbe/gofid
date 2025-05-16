"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<"pending" | "success" | "error">("pending");

  useEffect(() => {
    const emailParam = searchParams.get("email");
    const token = searchParams.get("token");
    
    if (emailParam) {
      setEmail(emailParam);
    }

    if (token) {
      verifyEmail(token);
    }
  }, [searchParams]);

  const verifyEmail = async (token: string) => {
    setLoading(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/verify-email`, { token });
      setVerificationStatus("success");
      toast.success("Email vérifié avec succès!");
    } catch (error) {
      setVerificationStatus("error");
      toast.error("Échec de la vérification de l'email");
    } finally {
      setLoading(false);
    }
  };

  const resendVerification = async () => {
    setLoading(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/resend-verification`, {
        email
      });
      
      toast.success("Email de vérification renvoyé!", {
        description: "Veuillez vérifier votre boîte de réception.",
        duration: 3000,
      });
    } catch (error: any) {
      toast.error("Échec de l'envoi!", {
        description: error.response?.data?.message || "Une erreur est survenue",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-xl shadow-lg">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold text-gray-900">Vérification de l'email</h2>
          {email && (
            <p className="mt-2 text-sm text-gray-600">
              Un email de vérification a été envoyé à {email}
            </p>
          )}
        </div>

        <div className="mt-8 space-y-6">
          {loading && (
            <div className="flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          )}

          {verificationStatus === "pending" && (
            <>
              <p className="text-gray-300 mb-6">
                Un email de vérification a été envoyé à <strong>{email}</strong>.
                Veuillez vérifier votre boîte de réception et cliquer sur le lien de vérification.
              </p>
              <Button
                onClick={resendVerification}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                Renvoyer l'email de vérification
              </Button>
            </>
          )}

          {verificationStatus === "success" && (
            <div className="text-center text-green-600">
              <p className="text-lg font-semibold">Email vérifié avec succès!</p>
              <Button
                className="mt-4"
                onClick={() => window.location.href = "/login"}
              >
                Aller à la page de connexion
              </Button>
            </div>
          )}

          {verificationStatus === "error" && (
            <div className="text-center text-red-600">
              <p className="text-lg font-semibold">Échec de la vérification</p>
              <p className="mt-2">Le lien de vérification est invalide ou a expiré.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}