// 'use client';

// import { useSearchParams } from "next/navigation";
// import { useRouter } from 'next/navigation';
// import { Button } from "@/components/ui/button";
// import { CheckCircle2, Clock, XCircle, ArrowLeft, CreditCard, ShoppingBag } from 'lucide-react';
// import { useState } from "react";

// type Transaction = {
//   id: number;
//   date: string;
//   amount: number;
//   points: number;
//   status: 'validé' | 'en attente' | 'rejeté';
//   description: string;
//   paymentMethod: string;
//   merchant: string;
//   location?: string;
// };

// export default function TransactionDetailPage() {
//   const router = useRouter();
//   const searchParams = useSearchParams();

//   const dataParam = searchParams.get("data");
//   const [transactionData] = useState<Transaction | null>(
//     dataParam ? JSON.parse(dataParam) : null
//   );

//   // useEffect(() => {
//   //   const dataString = searchParams.get("data");
//   //   if (dataString) {
//   //     try {
//   //       const parsedData = JSON.parse(dataString);
//   //       setTransactionData(parsedData);
//   //     } catch (error) {
//   //       console.error("Erreur de parsing des données de transaction :", error);
//   //     }
//   //   }
//   // }, [searchParams]);

//   const getStatusIcon = (status: Transaction['status']) => {
//     switch (status) {
//       case 'validé':
//         return <CheckCircle2 className="h-5 w-5 text-green-500" />;
//       case 'en attente':
//         return <Clock className="h-5 w-5 text-yellow-500" />;
//       case 'rejeté':
//         return <XCircle className="h-5 w-5 text-red-500" />;
//       default:
//         return null;
//     }
//   };

//   if (!transactionData) {
//     return (
//       <div className="flex flex-col items-center justify-center h-full p-10">
//         <p className="text-gray-500 text-center">Aucune donnée de transaction disponible.</p>
//         <Button className="mt-4" onClick={() => router.back()}>
//           Retour
//         </Button>
//       </div>
//     );
//   }

//   return (
//     <div className="flex-1 p-0">
//       <div className="max-w-3xl mx-auto">
//         <div className="flex items-center gap-4 mb-6">
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => router.back()}
//             className="flex items-center gap-2"
//           >
//             <ArrowLeft className="h-4 w-4" />
//             Retour
//           </Button>
//           <h1 className="text-2xl font-bold text-gray-900">Détails de la transaction</h1>
//         </div>

//         <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
//           <div className="p-6 border-b border-gray-200">
//             <div className="flex justify-between items-center">
//               <div className="flex items-center gap-3">
//                 {getStatusIcon(transactionData.status)}
//                 <span className={`text-sm font-medium px-3 py-1 rounded-full ${transactionData.status === 'validé' ? 'bg-green-50 text-green-700' :
//                     transactionData.status === 'en attente' ? 'bg-yellow-50 text-yellow-700' :
//                       'bg-red-50 text-red-700'
//                   }`}>
//                   {transactionData.status}
//                 </span>
//               </div>
//               <span className="text-sm text-gray-500">
//                 {new Date(transactionData.date).toLocaleDateString('fr-FR', {
//                   weekday: 'long',
//                   day: 'numeric',
//                   month: 'long',
//                   year: 'numeric',
//                   hour: '2-digit',
//                   minute: '2-digit'
//                 })}
//               </span>
//             </div>
//           </div>

//           <div className="p-6 space-y-6">
//             <div className="flex justify-between items-center">
//               <div>
//                 <h2 className="text-xl font-bold">{transactionData.merchant}</h2>
//                 <p className="text-gray-500">{transactionData.location}</p>
//               </div>
//               <div className="text-right">
//                 <p className="text-2xl font-bold">{transactionData.amount} €</p>
//                 <p className="text-primary font-medium">+{transactionData.points} points</p>
//               </div>
//             </div>

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div className="space-y-4">
//                 <div>
//                   <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
//                   <p className="text-gray-800">{transactionData.description}</p>
//                 </div>
//                 <div>
//                   <h3 className="text-sm font-medium text-gray-500 mb-2">Moyen de paiement</h3>
//                   <div className="flex items-center gap-2">
//                     <CreditCard className="h-5 w-5 text-gray-400" />
//                     <span>{transactionData.paymentMethod}</span>
//                   </div>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <h3 className="text-sm font-medium text-gray-500 mb-2">Catégorie</h3>
//                   <div className="flex items-center gap-2">
//                     <ShoppingBag className="h-5 w-5 text-gray-400" />
//                     <span>Électronique</span>
//                   </div>
//                 </div>
//                 <div>
//                   <h3 className="text-sm font-medium text-gray-500 mb-2">Référence</h3>
//                   {transactionData && (
//                     <p className="text-gray-800">
//                       TX-{transactionData.id}
//                     </p>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
//             <Button variant="outline" onClick={() => router.push('/support')}>
//               Signaler un problème
//             </Button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }





"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
// import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Confetti from "react-confetti";
import { useSearchParams } from "next/navigation" ;
import CountUp from "react-countup";
import { Suspense } from "react";
// Hook useWindowSize intégré directement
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