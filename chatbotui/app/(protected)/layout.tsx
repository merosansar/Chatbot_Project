'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { AppLayout } from '@/components/layout/AppLayout';
import { FullPageLoader } from '@/components/shared/LoadingSpinner';
import { UnauthorizedPage } from '@/components/shared/UnauthorizedPage';

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) return <FullPageLoader message="Verifying session…" />;
  if (!isAuthenticated) return <UnauthorizedPage />;

  return <AppLayout>{children}</AppLayout>;
}
