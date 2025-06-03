'use client';

import { Layout } from '@/components/client/layout';

export default function PagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Layout>{children}</Layout>;
}
