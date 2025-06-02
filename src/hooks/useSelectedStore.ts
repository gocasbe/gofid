import { useState, useEffect } from 'react';
import { Store } from '@/types/types.interface';

const SELECTED_STORE_KEY = 'selectedStore';

export const useSelectedStore = () => {
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Récupérer le magasin sélectionné du localStorage au chargement
    const storedStore = localStorage.getItem(SELECTED_STORE_KEY);
    if (storedStore) {
      setSelectedStore(JSON.parse(storedStore));
    }
  }, []);

  const selectStore = (store: Store) => {
    setSelectedStore(store);
    localStorage.setItem(SELECTED_STORE_KEY, JSON.stringify(store));
  };

  const fetchUserStores = async (userId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/stores/user/${userId}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des magasins');
      
      const data = await response.json();
      setStores(data);
      
      // Sélectionner le premier magasin par défaut si aucun n'est sélectionné
      if (!selectedStore && data.length > 0) {
        selectStore(data[0]);
      }
      
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      setLoading(false);
    }
  };

  return {
    selectedStore,
    selectStore,
    stores,
    fetchUserStores,
    loading,
    error
  };
}; 