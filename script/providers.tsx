'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { type ThemeProviderProps } from 'next-themes';
import { SessionProvider } from 'next-auth/react';
// import { PointsStoreProvider } from '@/stores/points-store';
import { SidebarProvider } from '@/components/ui/sidebar';

export function Providers({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      {...props}
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <SessionProvider>
        {/* <PointsStoreProvider> */}
          <SidebarProvider>
            {children}
          </SidebarProvider>
        {/* </PointsStoreProvider> */}
      </SessionProvider>
    </NextThemesProvider>
  );
}