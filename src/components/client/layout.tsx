'use client';

import { useState } from 'react';
import { Navbar } from './navbar';
import { ClientSidebar } from './sidebar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from "sonner";

export function Layout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [queryClient] = useState(() => new QueryClient());

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-50">
        <Navbar onMobileMenuToggle={toggleSidebar} />
        <ClientSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
        <main className="pt-16 md:pt-20 md:ml-64 p-6">
          {children}
        </main>
      </div>
      <Toaster position="bottom-right" duration={5000} />
    </QueryClientProvider>
  );
} 