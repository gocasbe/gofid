'use client';

import { useEffect, useState } from 'react';
import { Navbar } from './navbar';
import { ClientSidebar } from './sidebar';
import { usePathname } from 'next/navigation';
import { saveLastRoute } from '@/lib/session';

export function Layout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    saveLastRoute(pathname);
  }, [pathname]);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onMobileMenuToggle={toggleSidebar} />
      <ClientSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
      <main className="pt-16 md:pt-20 md:ml-64 p-3 sm:p-6">
        {children}
      </main>
    </div>
  );
}
