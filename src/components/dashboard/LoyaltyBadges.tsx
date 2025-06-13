import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Award, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface Badge {
  id: string;
  nom: string;
  montantRemise: number;
  dateObtention: string;
  points: number;
}

interface LoyaltyBadgesProps {
  badges: Badge[];
  totalPoints: number;
}

const LoyaltyBadges: React.FC<LoyaltyBadgesProps> = ({ badges, totalPoints }) => {
  const router = useRouter();

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Award className="w-5 h-5 text-orange-500" />
          Programme de Fidélité
        </CardTitle>
        <Button
          variant="outline"
          className="text-orange-500 border-orange-500 hover:bg-orange-50"
          onClick={() => router.push('/carte')}
        >
          Voir la carte
        </Button>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="flex items-center gap-2 text-gray-600">
            <span className="font-semibold">Points actuels :</span>
            <span className="text-orange-500 font-bold">{totalPoints}</span>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className="bg-orange-50 rounded-lg p-4 border border-orange-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-5 h-5 text-orange-500" />
                <span className="font-semibold text-gray-800">{badge.nom}</span>
              </div>
              <p className="text-orange-600 font-bold">{badge.montantRemise}€ de remise</p>
              <p className="text-sm text-gray-500">Obtenu à {badge.points} points</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default LoyaltyBadges; 