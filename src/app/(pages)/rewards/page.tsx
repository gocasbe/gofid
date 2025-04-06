'use client';
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useStore, useRewards, usePoints } from "@/store/use-store";
import { ClientSidebar } from "@/components/client/sidebar";
import { Gift, Coffee, Percent, Utensils, Zap, BadgeCheck } from "lucide-react";
import { toast } from "sonner";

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
  const points = usePoints();
  const rewards = useRewards();
  const { redeemReward } = useStore();

  const handleRedeem = (rewardId: string) => {
    redeemReward(rewardId);
    toast.success('Récompense échangée avec succès!');
  };

  // Fusionner les données statiques avec l'état du store
  const availableRewards = rewardData.map(reward => {
    const storeReward = rewards.find((r: { id: string; available: boolean; claimed: boolean }) => r.id === reward.id);
    return {
      ...reward,
      available: storeReward ? storeReward.available : false,
      claimed: storeReward ? storeReward.claimed : false
    };
  });

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-white">
      <ClientSidebar />
      
      <div className="md:ml-64 flex-1 p-4 sm:p-6 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-center md:items-start mb-8 gap-4">
            <div className="flex flex-col justify-content items-center">
              <h1 className="text-2xl sm:text-3xl font-bold text-dark">Récompenses disponibles</h1>
              <p className="text-stroke-dark/70 text-sm sm:text-base">Échangez vos points contre des avantages exclusifs</p>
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
    </div>
  );
}