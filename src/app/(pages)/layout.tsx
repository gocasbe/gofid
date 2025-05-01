'use client';

import { ClientSidebar } from "@/components/client/sidebar";
import { Navbar } from "@/components/client/navbar";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from "react";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Utiliser useState pour garantir une seule instance de QueryClient côté client
  const [queryClient] = useState(() => new QueryClient());

  return (
    <div className="flex min-h-screen bg-gray-50">
      <ClientSidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-6 md:ml-64 mt-16 ">
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        </main>
      </div>
    </div>
  );
}
