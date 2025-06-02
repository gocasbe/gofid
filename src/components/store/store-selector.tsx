import { Store } from '@/types/types.interface';
import { useSelectedStore } from '@/hooks/useSelectedStore';
import { useEffect } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Store as StoreIcon } from 'lucide-react';

interface StoreSelectorProps {
  userId: string;
  className?: string;
}

export function StoreSelector({ userId, className = '' }: StoreSelectorProps) {
  const { selectedStore, selectStore, stores, fetchUserStores, loading } = useSelectedStore();

  useEffect(() => {
    if (userId) {
      fetchUserStores(userId);
    }
  }, [userId]);

  if (loading) {
    return (
      <div className="flex items-center space-x-2 text-sm text-gray-500">
        <StoreIcon className="h-4 w-4" />
        <span>Chargement des magasins...</span>
      </div>
    );
  }

  if (!stores.length) {
    return (
      <div className="flex items-center space-x-2 text-sm text-gray-500">
        <StoreIcon className="h-4 w-4" />
        <span>Aucun magasin disponible</span>
      </div>
    );
  }

  return (
    <Select
      value={selectedStore?.id.toString()}
      onValueChange={(value) => {
        const store = stores.find(s => s.id.toString() === value);
        if (store) selectStore(store);
      }}
    >
      <SelectTrigger className={`w-[200px] ${className}`}>
        <SelectValue>
          <div className="flex items-center space-x-2">
            <StoreIcon className="h-4 w-4" />
            <span>{selectedStore?.nom || 'Sélectionner un magasin'}</span>
          </div>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {stores.map((store) => (
          <SelectItem key={store.id} value={store.id.toString()}>
            <div className="flex items-center space-x-2">
              <StoreIcon className="h-4 w-4" />
              <span>{store.nom}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
} 