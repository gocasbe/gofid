// app/logout/page.tsx
'use client';

// import { useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import { useStore } from "@/store/use-store";
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Loader from '@/components/loader/loader';
export default function LogoutPage() {
//   const { resetAuth } = useStore();
//   const router = useRouter();

//   useEffect(() => {
//     const logout = async () => {
//       // Appel API pour déconnexion côté serveur
//       try {
//         const response = await fetch('/api/auth/logout', {
//           method: 'POST',
//           credentials: 'include',
//         });

//         if (response.ok) {
//           // Réinitialiser le state client
//           resetAuth();
//           // Rediriger vers la page de login après un délai
//           setTimeout(() => {
//             router.push('/login');
//           }, 1500);
//         }
//       } catch (error) {
//         console.error('Logout failed:', error);
//         router.push('/login');
//       }
//     };

//     logout();
//   }, [resetAuth, router]);

// 'use client';


// export default function LogoutPage() {
    const router = useRouter();

    useEffect(() => {
        localStorage.removeItem('authToken'); // Supprime le token d'authentification
        const timeout = setTimeout(() => {
            router.replace('/'); // Utilise `replace` pour empêcher de revenir en arrière
        }, 1500);

        return () => clearTimeout(timeout); // Nettoie le timeout si le composant est démonté
    }, [router]);

    return (
        // <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        //     <div className="text-center p-8 max-w-md">
        //         <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-6" />
        //         <h1 className="text-2xl font-bold mb-4">Déconnexion en cours...</h1>
        //         <p className="text-muted-foreground text-sm">
        //             Veuillez patienter pendant que nous terminons votre déconnexion.
        //         </p>
        //     </div>
        // </div>
        <Loader message="Déconnexion en cours..." />
    );

}