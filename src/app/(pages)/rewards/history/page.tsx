import { ClientSidebar } from '@/components/client/sidebar';
import { Gift, Trophy, Star, Zap, BadgeCheck } from 'lucide-react';
import React from 'react';

const RewardsHistoryPage = () => {
    const rewardsHistory = [
        { 
            id: 1, 
            date: '2023-10-01', 
            description: 'Récompense pour complétion du défi A', 
            points: 50,
            type: 'challenge',
            icon: <Trophy className="h-5 w-5 text-primary" />
        },
        { 
            id: 2, 
            date: '2023-10-05', 
            description: 'Bonus de fidélité mensuel', 
            points: 100,
            type: 'loyalty',
            icon: <Star className="h-5 w-5 text-yellow-500" />
        },
        { 
            id: 3, 
            date: '2023-10-10', 
            description: 'Participation à l\'événement spécial', 
            points: 75,
            type: 'event',
            icon: <Zap className="h-5 w-5 text-orange-500" />
        },
        { 
            id: 4, 
            date: '2023-10-15', 
            description: 'Premier scan de la semaine', 
            points: 30,
            type: 'achievement',
            icon: <BadgeCheck className="h-5 w-5 text-green-500" />
        },
    ];

    const totalPoints = rewardsHistory.reduce((sum, reward) => sum + reward.points, 0);

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-primary/5">
            {/* Sidebar fixe */}
            <ClientSidebar />
            
            <div className="ml-64 flex-1 p-8">
                <div className="max-w-4xl mx-auto">
                    {/* Header avec total de points */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800">Historique des Récompenses</h1>
                            <p className="text-gray-500">Vos gains et réalisations</p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-primary/10 flex items-center gap-3">
                            <div className="bg-primary/10 p-3 rounded-full">
                                <Gift className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total accumulé</p>
                                <p className="text-2xl font-bold text-primary">{totalPoints} pts</p>
                            </div>
                        </div>
                    </div>

                    {/* Liste des récompenses */}
                    <div className="bg-white shadow-lg rounded-2xl overflow-hidden">
                        <div className="divide-y divide-gray-100">
                            {rewardsHistory.map((reward) => (
                                <div key={reward.id} className="p-5 hover:bg-gray-50 transition-colors duration-150 group">
                                    <div className="flex items-start gap-4">
                                        <div className="mt-1">
                                            <div className="p-2 rounded-lg bg-primary/10">
                                                {reward.icon}
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="font-medium text-gray-800 group-hover:text-primary transition-colors">
                                                        {reward.description}
                                                    </h3>
                                                    <span className="text-xs text-gray-400">{new Date(reward.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                                </div>
                                                <span className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full text-sm">
                                                    +{reward.points} pts
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Footer */}
                        <div className="bg-gray-50 px-6 py-4 text-center">
                            <p className="text-sm text-gray-500">
                                Vous avez gagné {totalPoints} points cette saison
                            </p>
                        </div>
                    </div>

                    {/* Section CTA */}
                    <div className="mt-8 bg-gradient-to-r from-primary to-primary/90 rounded-xl p-6 text-white">
                        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                            <div>
                                <h3 className="font-bold text-xl">Envie de plus de récompenses ?</h3>
                                <p className="opacity-90">Scannez plus de factures pour accumuler des points !</p>
                            </div>
                            <button className="bg-white text-primary hover:bg-gray-100 px-6 py-3 rounded-lg font-medium whitespace-nowrap transition-colors">
                                Scanner une facture
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RewardsHistoryPage;