'use client';
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useStore, useRewards, usePoints } from "@/store/use-store";

import { Gift, Coffee, Percent, Utensils, Zap, BadgeCheck } from "lucide-react";
import { toast } from "sonner";
import useAutoLogin from "@/hooks/usecheckLogin";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/axios-config";
const rewardData = [
  { 
    id: 'reward_001',
    name: "Café gratuit", 
    pointsCost: 50, 
    description: "Un café offert dans notre établissement",
    icon: <Coffee className="h-6 w-6" />,
    bgColor: "bg-amber-50",
    borderColor: "border-stroke",
    iconColor: "text-amber-600"
  },
  { 
    id: 'reward_002',
    name: "Réduction 10%", 
    pointsCost: 100, 
    description: "10% de réduction sur votre prochain achat",
    icon: <Percent className="h-6 w-6" />,
    bgColor: "bg-primary/5",
    borderColor: "border-stroke",
    iconColor: "text-primary"
  },
  { 
    id: 'reward_003',
    name: "Menu complet", 
    pointsCost: 150, 
    description: "Un menu complet offert",
    icon: <Utensils className="h-6 w-6" />,
    bgColor: "bg-emerald-50",
    borderColor: "border-stroke",
    iconColor: "text-emerald-600"
  },
  { 
    id: 'reward_004',
    name: "Bonus surprise", 
    pointsCost: 75, 
    description: "Une surprise spéciale pour vous",
    icon: <Zap className="h-6 w-6" />,
    bgColor: "bg-purple-50",
    borderColor: "border-stroke",
    iconColor: "text-purple-600"
  },
  { 
    id: 'reward_005',
    name: "Certificat VIP", 
    pointsCost: 200, 
    description: "Accès VIP pour 1 mois",
    icon: <BadgeCheck className="h-6 w-6" />,
    bgColor: "bg-rose-50",
    borderColor: "border-stroke",
    iconColor: "text-rose-600"
  },
];

export default function RewardsPage() {
  useAutoLogin({path: "/rewards"});
  const fallbackPoints = usePoints();
  const rewards = useRewards();
  const { redeemReward } = useStore();
  const [points, setPoints] = useState(fallbackPoints);
  const [apiRewards, setApiRewards] = useState<any[]>([]);
  const [conversionText, setConversionText] = useState("100 points = récompense selon le magasin");

  useEffect(() => {
    let mounted = true;

    async function loadRewards() {
      try {
        const session = await apiClient.get("/api/auth/verify-token");
        const user = session.data.user;
        const store = session.data.store;
        const [pointsRes, rewardsRes] = await Promise.all([
          apiClient.get(`/api/users/${user.id}/points`).catch(() => null),
          store?.id ? apiClient.get(`/api/rewards/store/${store.id}`).catch(() => null) : Promise.resolve(null),
        ]);

        if (!mounted) return;
        setPoints(Number(pointsRes?.data?.totalPoints || fallbackPoints || 0));
        setApiRewards(Array.isArray(rewardsRes?.data?.rewards) ? rewardsRes.data.rewards : []);

        const program = store?.loyaltyProgram;
        if (program?.montant_declenchement && program?.points_attribues) {
          setConversionText(
            `${program.montant_declenchement} d'achat = ${program.points_attribues} point(s)`,
          );
        }
      } catch {
        setPoints(fallbackPoints || 0);
      }
    }

    loadRewards();
    return () => {
      mounted = false;
    };
  }, [fallbackPoints]);

  const handleRedeem = async (rewardId: string | number) => {
    if (typeof rewardId === "number") {
      await apiClient.post(`/api/rewards/${rewardId}/redeem`);
      toast.success('Récompense échangée avec succès!');
      return;
    }
    redeemReward(String(rewardId));
    toast.success('Récompense échangée avec succès!');
  };

  const availableRewards = apiRewards.length
    ? apiRewards.map((reward) => ({
        id: reward.id,
        name: reward.titre || reward.nom,
        pointsCost: reward.points_requis,
        description: reward.description,
        icon: <Gift className="h-6 w-6" />,
        bgColor: "bg-primary/5",
        borderColor: "border-stroke",
        iconColor: "text-primary",
        available: reward.actif !== false,
        claimed: false,
      }))
    : rewardData.map(reward => {
    const storeReward = rewards.find((r: { id: string; available: boolean; claimed: boolean }) => r.id === reward.id);
    return {
      ...reward,
      available: storeReward ? storeReward.available : false,
      claimed: storeReward ? storeReward.claimed : false
    };
  });

  return (
      
      <div className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-center md:items-start mb-8 gap-4">
            <div className="flex flex-col justify-content items-center">
              <h1 className="text-2xl sm:text-3xl font-bold text-dark">Récompenses disponibles</h1>
              <p className="text-stroke-dark/70 text-sm sm:text-base text-center">Échangez vos points contre des avantages exclusifs</p>
              <p className="text-stroke-dark/70 text-sm sm:text-base text-center">{conversionText}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-white px-4 sm:px-6 py-3 rounded-xl shadow-sm border border-stroke flex items-center gap-3">
                <div className="bg-primary/10 p-2 rounded-full">
                  <Gift className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-stroke-dark/70">Vos points</p>
                  <p className="text-lg sm:text-xl font-bold text-primary">{points} pts</p>
                </div>
              </div>
            </div>
          </div>

          {/* Rewards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {availableRewards.map((reward) => (
              <Card 
                key={reward.id} 
                className={`flex flex-col border ${reward.borderColor} hover:shadow-md transition-all duration-200 h-full overflow-hidden`}
              >
                <CardHeader className={`${reward.bgColor} p-4 sm:p-6 flex items-center gap-4`}>
                  <div className={`p-3 rounded-full bg-white shadow-sm ${reward.iconColor}`}>
                    {reward.icon}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-dark">{reward.name}</h3>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 flex-grow">
                  <p className="text-stroke-dark/80 text-sm sm:text-base">{reward.description}</p>
                  <div className="mt-4 sm:mt-6 flex items-center justify-between border-t border-stroke pt-4">
                    <span className="text-sm font-medium text-stroke-dark/70">Coût</span>
                    <span className="font-bold text-primary">{reward.pointsCost} pts</span>
                  </div>
                </CardContent>
                <CardFooter className="p-0">
                  <Button 
                    disabled={points < reward.pointsCost || !reward.available || reward.claimed}
                    onClick={() => handleRedeem(reward.id)}
                    className={`w-full rounded-none ${
                      points >= reward.pointsCost && reward.available && !reward.claimed 
                        ? 'bg-primary hover:bg-primary/90' 
                        : 'bg-stroke text-stroke-dark/50 cursor-not-allowed'
                    } h-12 sm:h-14`}
                    size="lg"
                  >
                    {reward.claimed 
                      ? 'Déjà obtenue' 
                      : !reward.available 
                        ? 'Indisponible' 
                        : points >= reward.pointsCost 
                          ? 'Échanger maintenant' 
                          : 'Points insuffisants'}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {/* Info Section */}
          <div className="mt-8 sm:mt-12 bg-white rounded-xl shadow-sm p-6 sm:p-8 border border-stroke">
            <h2 className="text-xl sm:text-2xl font-bold text-dark mb-4 sm:mb-6">Comment ça marche ?</h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-full flex-shrink-0">
                  <span className="text-primary font-bold text-lg">1</span>
                </div>
                <div>
                  <h3 className="font-semibold text-dark mb-2">Scannez vos factures</h3>
                  <p className="text-stroke-dark/70 text-sm sm:text-base">Gagnez 1 point pour chaque euro dépensé</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-full flex-shrink-0">
                  <span className="text-primary font-bold text-lg">2</span>
                </div>
                <div>
                  <h3 className="font-semibold text-dark mb-2">Accumulez des points</h3>
                  <p className="text-stroke-dark/70 text-sm sm:text-base">Vos points s'ajoutent à votre portefeuille</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 p-3 rounded-full flex-shrink-0">
                  <span className="text-primary font-bold text-lg">3</span>
                </div>
                <div>
                  <h3 className="font-semibold text-dark mb-2">Échangez vos points</h3>
                  <p className="text-stroke-dark/70 text-sm sm:text-base">Obtenez des récompenses exclusives</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}
