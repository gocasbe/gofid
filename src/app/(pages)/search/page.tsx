'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { colors } from '@/utils/colors';
import { API_URL } from '@/lib/axios-config';
import axios from 'axios';
import { toast } from 'sonner';
// Importer les composants nécessaires
// Assurez-vous d'avoir les composants Input et Button dans votre projet
function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Initialiser avec la valeur de l'URL si présente
    const query = searchParams.get('q');
    if (query) setSearchQuery(query);
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      // Ici vous pourriez aussi appeler une API de recherche
    }
  };

  return (
    <div className="container mx-auto px-4 py-20">
      <div className="max-w-3xl mx-auto">
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative flex items-center">
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher des produits, services..."
              className="pl-12 pr-6 py-6 text-lg border-2 border-gray-200 focus:border-primary rounded-full"
            />
            <Search className={`absolute left-4 h-5 w-5 text-gray-400`} />
            <Button
              type="submit"
              className={`absolute right-2  bg-[${colors.orange}] hover:bg-primary/90 rounded-full px-6 py-2`}
            >
              Rechercher
            </Button>
          </div>
        </form>

        <div className="search-results">
          {searchParams.get('q') ? (
            <div>
              <h2 className="text-2xl font-bold mb-4">
                Résultats pour "{searchParams.get('q')}"
              </h2>
              {/* Ici vous afficherez les résultats de recherche */}
              <p className="text-gray-500">Fonctionnalité de recherche en cours de développement...</p>
            </div>
          ) : (
            <div className="text-center py-10">
              <Search className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-xl font-medium text-gray-900">Que recherchez-vous ?</h3>
              <p className="text-gray-500 mt-2">
                Saisissez votre recherche dans la barre ci-dessus
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}