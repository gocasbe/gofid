"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
// import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Confetti from "react-confetti";
import { useSearchParams } from "next/navigation";
import CountUp from "react-countup";
import { Suspense } from "react";
import { colors } from "@/utils/colors";
// Hook useWindowSize intégré directement et precisement

function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: undefined as number | undefined,
    height: undefined as number | undefined,
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowSize;
}

function ScanSuccessPage() {
  const searchParams = useSearchParams();
  const points = searchParams.get("points");
  //const router = useRouter();
  const { width, height } = useWindowSize();
  const [showConfetti, setShowConfetti] = useState(true);
  const [countdown, setCountdown] = useState(10);

  // Redirection automatique après 10 secondes
  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     router.push("/dashboard");
  //   }, 10000);

  //   return () => clearTimeout(timer);
  // }, [router]);

  // Compte à rebours
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Disparition progressive des confettis
  useEffect(() => {
    const confettiTimer = setTimeout(() => {
      setShowConfetti(false);
    }, 5000);

    return () => clearTimeout(confettiTimer);
  }, []);

  return (
    <main className="flex-1 flex flex-col w-full items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {showConfetti && width && height && (
        <Confetti
          width={width}
          height={height}
          recycle={false}
          numberOfPieces={500}
          gravity={0.2}
        />
      )}

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-auto md:w-full bg-white rounded-2xl shadow-lg p-6 sm:p-8 space-y-6 z-10"
      >
        <div className="flex justify-center">
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 10, -10, 0],
            }}
            transition={{ repeat: 2, duration: 0.5 }}
            className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-green-100"
          >
            <CheckCircle className="w-10 h-10 sm:w-12 sm:h-12 text-green-600" />
          </motion.div>
        </div>

        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-2xl sm:text-3xl font-bold text-center text-green-800"
        >
          Facture validée !
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-base sm:text-lg text-muted-foreground text-center w-auto"
        >
          Vos points ont été crédités avec succès.
        </motion.p>

        {points && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-3xl sm:text-4xl font-bold text-center text-green-600"
          >
            <CountUp start={0} end={parseInt(points, 10)} duration={5} />
            <span> points</span>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 pt-4"
        >
          <Link href="/dashboard" passHref className="flex-1">
            <Button className="w-full py-4 sm:py-6 text-base sm:text-lg bg-green-600 hover:bg-green-700 transition-colors">
              Retour au tableau de bord
            </Button>
          </Link>
          <Link href="/rewards" passHref className="flex-1">
            <Button
              className="w-full py-4 sm:py-6 text-base sm:text-lg"
              variant="outline"
            >
              Voir les récompenses
            </Button>
          </Link>
        </motion.div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ delay: 1 }}
        className="text-xs sm:text-sm text-muted-foreground mt-8 z-10 text-center"
      >
        Redirection automatique dans {countdown} seconde
        {countdown > 1 ? "s" : ""}...
      </motion.p>
    </main>
  );
}
export default function ScanSuccessPageWrapper() {
  return (
    <Suspense fallback={<p>Chargement...</p>}>
      <ScanSuccessPage />
    </Suspense>
  );
}