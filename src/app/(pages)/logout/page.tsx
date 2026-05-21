// app/logout/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Loader from '@/components/loader/loader';

export default function LogoutPage() {
    const router = useRouter();

    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('authToken');
        }
        const timeout = setTimeout(() => {
            router.replace('/');
        }, 1500);

        return () => clearTimeout(timeout);
    }, [router]);

    return <Loader message="Déconnexion en cours..." />;
}