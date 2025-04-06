// import { create } from 'zustand';

// interface StoreState {
//     count: number;
//     increment: () => void;
//     decrement: () => void;
// }

// export const useStore = create<StoreState>((set) => ({
//     count: 0,
//     increment: () => set((state) => ({ count: state.count + 1 })),
//     decrement: () => set((state) => ({ count: state.count - 1 })),
// }));


// store/use-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
type Store = {
  points: number;
  addPoints: (amount: number) => void;
};


type User = {
  id: string;
  name: string;
  email: string;
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  joinDate: string;
};

type Transaction = {
  id: string;
  amount: number;
  points: number;
  date: string;
  merchant: string;
  category: 'food' | 'electronics' | 'fashion' | 'other';
};

type Reward = {
  id: string;
  name: string;
  pointsCost: number;
  claimed: boolean;
  available: boolean;
};

interface StoreState {
  user: User;
  points: number;
  transactions: Transaction[];
  rewards: Reward[];
  addPoints: (amount: number) => void;
  redeemReward: (rewardId: string) => void;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  resetPoints: () => void;
}


export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      user: {
        id: 'user_123',
        name: 'Loico',
        email: 'charlesnjiosseu@gmail.com',
        level: 'gold',
        joinDate: '2023-01-15',
      },
      points: 1250,
      transactions: [
        {
          id: 'txn_001',
          amount: 42.5,
          points: 42,
          date: '2023-06-15',
          merchant: 'ElectroShop',
          category: 'electronics',
        },
        {
          id: 'txn_002',
          amount: 18.9,
          points: 18,
          date: '2023-06-10',
          merchant: 'Bistro Café',
          category: 'food',
        },
        {
          id: 'txn_003',
          amount: 65.3,
          points: 65,
          date: '2023-06-05',
          merchant: 'SuperMarket',
          category: 'food',
        },
      ],
      rewards: [
        {
          id: 'reward_001',
          name: 'Bon réduction 10€',
          pointsCost: 500,
          claimed: false,
          available: true,
        },
        {
          id: 'reward_002',
          name: 'Cadeau surprise',
          pointsCost: 1000,
          claimed: true,
          available: false,
        },
        {
          id: 'reward_003',
          name: 'Livraison gratuite',
          pointsCost: 300,
          claimed: false,
          available: true,
        },
      ],
      addPoints: (pts: number) => set((state) => ({ points: state.points + pts })),
      addPoints3: (amount: number) => {
        const currentPoints = get().points;
        const newLevel = calculateLevel(currentPoints + amount);
        
        set((state) => ({
          points: state.points + amount,
          user: {
            ...state.user,
            level: newLevel,
          },
        }));
      },
      redeemReward: (rewardId) => {
        set((state) => {
          const reward = state.rewards.find(r => r.id === rewardId);
          if (!reward || reward.pointsCost > state.points || !reward.available) {
            return state;
          }
          
          return {
            points: state.points - reward.pointsCost,
            rewards: state.rewards.map(r => 
              r.id === rewardId ? { ...r, claimed: true, available: false } : r
            ),
          };
        });
      },
      addTransaction: (transaction) => {
        const newTransaction = {
          ...transaction,
          id: `txn_${Date.now()}`,
        };
        
        set((state) => ({
          transactions: [newTransaction, ...state.transactions],
        }));
        
        // Ajouter les points automatiquement
        get().addPoints(transaction.points);
      },
      resetPoints: () => {
        set({ points: 0 });
      },
    }),
    {
      name: 'loyalty-store', // Nom pour le localStorage
      partialize: (state) => ({ 
        user: state.user,
        points: state.points,
        transactions: state.transactions,
        rewards: state.rewards,
      }), // Seulement ces données seront persistées
    }
  )
);
// ok

// Helper function to calculate user level based on points
function calculateLevel(points: number): StoreState['user']['level'] {
  if (points >= 5000) return 'platinum';
  if (points >= 2000) return 'gold';
  if (points >= 1000) return 'silver';
  return 'bronze';
}

// Export des hooks dérivés pour une meilleure organisation
export const useUser = () => useStore((state) => state.user);
export const usePoints = () => useStore((state) => state.points);
export const useTransactions = () => useStore((state) => state.transactions);
export const useRewards = () => useStore((state) => state.rewards);
export const useAvailableRewards = () => 
  useStore((state) => state.rewards.filter(r => r.available && !r.claimed));// Ajoutez cette interface si elle n'existe pas déjà
